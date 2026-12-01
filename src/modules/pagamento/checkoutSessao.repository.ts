import { prisma } from "@/lib/prisma";

export type CheckoutSessaoStatus =
  | "PENDENTE"
  | "CONCLUIDA"
  | "REJEITADA"
  | "EXPIRADA"
  | "CANCELADA"
  | "PAGA_SEM_ESTOQUE";

export type CheckoutSessaoItemWriteData = {
  produtoId: string;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
};

export type CheckoutSessaoWriteData = {
  usuarioId: string;
  enderecoId: string;
  frete: number;
  mpPreferenceId: string;
  expiraEm: Date;
  itens: CheckoutSessaoItemWriteData[];
};

/**
 * Peça que deixou de estar disponível entre a validação do carrinho e a
 * reserva (outra compra, o balcão ou uma reserva chegou antes).
 */
export class PecaIndisponivelError extends Error {
  constructor(nomeProduto: string) {
    super(
      `A peça "${nomeProduto}" acabou de ficar indisponível. Remova-a do carrinho e tente novamente.`
    );
    this.name = "PecaIndisponivelError";
  }
}

type Transacao = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0];

export class CheckoutSessaoRepository {
  /**
   * Cria a sessão e reserva as peças na mesma transação. O `updateMany`
   * com `status: DISPONIVEL` é o que impede duas compras (ou o balcão) de
   * levarem a mesma peça: se outra operação chegou antes, `count` vem 0 e
   * nada é gravado.
   */
  async createComReserva(
    data: CheckoutSessaoWriteData
  ) {
    return prisma.$transaction(async (tx) => {
      for (const item of data.itens) {
        const resultado =
          await tx.produto.updateMany({
            where: {
              id: item.produtoId,
              status: "DISPONIVEL",
            },
            data: {
              status: "RESERVADO",
            },
          });

        if (resultado.count === 0) {
          throw new PecaIndisponivelError(
            item.nomeProduto
          );
        }
      }

      return tx.checkoutSessao.create({
        data: {
          usuarioId: data.usuarioId,
          enderecoId: data.enderecoId,
          frete: data.frete,
          mpPreferenceId: data.mpPreferenceId,
          expiraEm: data.expiraEm,
          itens: {
            create: data.itens.map((item) => ({
              produtoId: item.produtoId,
              quantidade: item.quantidade,
              precoUnitario: item.precoUnitario,
            })),
          },
        },
      });
    });
  }

  async findById(id: string) {
    return prisma.checkoutSessao.findUnique({
      where: {
        id,
      },
    });
  }

  async findComItens(id: string) {
    return prisma.checkoutSessao.findUnique({
      where: {
        id,
      },
      include: {
        itens: true,
      },
    });
  }

  /**
   * A CheckoutSessao nasce com um `mpPreferenceId` placeholder (ainda não
   * sabemos o id real da preferência antes de criá-la no Mercado Pago, e
   * a coluna é NOT NULL + UNIQUE). Este método substitui o placeholder
   * pelo id real assim que a preferência é criada.
   */
  async atualizarPreferenceId(
    id: string,
    mpPreferenceId: string
  ) {
    return prisma.checkoutSessao.update({
      where: {
        id,
      },
      data: {
        mpPreferenceId,
      },
    });
  }

  async updateStatus(
    id: string,
    status: CheckoutSessaoStatus,
    pedidoId?: string
  ) {
    return prisma.checkoutSessao.update({
      where: {
        id,
      },
      data: {
        status,
        ...(pedidoId ? { pedidoId } : {}),
      },
    });
  }

  /**
   * Encerra uma sessão ainda PENDENTE e devolve as peças dela para a
   * loja. O `updateMany` com `status: PENDENTE` torna a operação segura
   * contra o webhook chegando ao mesmo tempo: só quem virar a sessão
   * primeiro libera as peças.
   */
  async encerrarPendente(
    id: string,
    status: Extract<
      CheckoutSessaoStatus,
      "EXPIRADA" | "CANCELADA" | "REJEITADA"
    >
  ) {
    return prisma.$transaction(async (tx) => {
      const resultado =
        await tx.checkoutSessao.updateMany({
          where: {
            id,
            status: "PENDENTE",
          },
          data: {
            status,
          },
        });

      if (resultado.count === 0) {
        return false;
      }

      await this.liberarPecas(tx, [id]);

      return true;
    });
  }

  /**
   * Libera as reservas vencidas (pagamento não concluído no prazo).
   * Consulta barata pelo índice (status, expiraEm) e só grava quando
   * existe algo vencido.
   */
  async liberarExpiradas(agora = new Date()) {
    const vencidas =
      await prisma.checkoutSessao.findMany({
        where: {
          status: "PENDENTE",
          expiraEm: {
            lt: agora,
          },
        },
        select: {
          id: true,
        },
        take: 50,
      });

    for (const sessao of vencidas) {
      await this.encerrarPendente(
        sessao.id,
        "EXPIRADA"
      );
    }

    return vencidas.length;
  }

  async findPendentesDoUsuario(
    usuarioId: string
  ) {
    return prisma.checkoutSessao.findMany({
      where: {
        usuarioId,
        status: "PENDENTE",
      },
      select: {
        id: true,
      },
    });
  }

  /** Peças que este usuário está pagando agora (reservadas para ele). */
  async findProdutoIdsReservadosPeloUsuario(
    usuarioId: string,
    agora = new Date()
  ) {
    const itens =
      await prisma.checkoutSessaoItem.findMany({
        where: {
          checkoutSessao: {
            usuarioId,
            status: "PENDENTE",
            expiraEm: {
              gt: agora,
            },
          },
        },
        select: {
          produtoId: true,
        },
      });

    return new Set(
      itens.map((item) => item.produtoId)
    );
  }

  /**
   * Peças presas num pagamento online em andamento. O balcão consulta
   * isto para não vender uma peça que alguém está pagando pelo site.
   */
  async findReservasOnlineAtivas(
    produtoIds: string[],
    agora = new Date()
  ) {
    if (produtoIds.length === 0) {
      return new Map<string, Date>();
    }

    const itens =
      await prisma.checkoutSessaoItem.findMany({
        where: {
          produtoId: {
            in: produtoIds,
          },
          checkoutSessao: {
            status: "PENDENTE",
            expiraEm: {
              gt: agora,
            },
          },
        },
        select: {
          produtoId: true,
          checkoutSessao: {
            select: {
              expiraEm: true,
            },
          },
        },
      });

    return new Map(
      itens.map((item) => [
        item.produtoId,
        item.checkoutSessao.expiraEm as Date,
      ])
    );
  }

  /** Volta para DISPONIVEL só as peças que esta reserva segurava. */
  private async liberarPecas(
    tx: Transacao,
    sessaoIds: string[]
  ) {
    const itens =
      await tx.checkoutSessaoItem.findMany({
        where: {
          checkoutSessaoId: {
            in: sessaoIds,
          },
        },
        select: {
          produtoId: true,
        },
      });

    if (itens.length === 0) {
      return;
    }

    await tx.produto.updateMany({
      where: {
        id: {
          in: itens.map(
            (item) => item.produtoId
          ),
        },
        status: "RESERVADO",
        // Reserva feita no admin/balcão nunca é desfeita por aqui.
        reservas: {
          none: {
            status: "ATIVA",
          },
        },
      },
      data: {
        status: "DISPONIVEL",
      },
    });
  }
}
