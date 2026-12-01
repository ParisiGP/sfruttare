import { prisma } from "@/lib/prisma";
import type { PedidoStatus } from "./pedido.types";

export type PedidoItemWriteData = {
  produtoId: string;
  quantidade: number;
  precoUnitario: number;
};

export type PedidoWriteData = {
  usuarioId: string;
  enderecoId: string | null;
  status: PedidoStatus;
  frete: number;
  total: number;
  formaPagamento?: string;
  itens: PedidoItemWriteData[];
};

export type PedidoDeCheckoutWriteData =
  PedidoWriteData & {
    checkoutSessaoId: string;
    /**
     * Em que situação a peça pode estar para virar venda: `RESERVADO`
     * quando a reserva desta sessão ainda vale; `DISPONIVEL` quando ela
     * já tinha vencido e a peça voltou para a loja.
     */
    statusPermitidos: ("DISPONIVEL" | "RESERVADO")[];
  };

/** A peça foi vendida para outra pessoa antes deste pagamento chegar. */
export class EstoqueEsgotadoError extends Error {
  constructor(public produtoId: string) {
    super(
      `Peça ${produtoId} já não estava disponível ao confirmar o pagamento.`
    );
    this.name = "EstoqueEsgotadoError";
  }
}

export class PedidoRepository {
  /**
   * Fecha a venda online numa transação só: baixa o estoque (a peça vira
   * VENDIDO quando zera), cria o Pedido, conclui a CheckoutSessao e tira
   * do carrinho só as peças compradas. Se qualquer peça já tiver sido
   * vendida, nada é gravado e `EstoqueEsgotadoError` sobe.
   */
  async createAPartirDeCheckout(
    data: PedidoDeCheckoutWriteData
  ) {
    return prisma.$transaction(async (tx) => {
      for (const item of data.itens) {
        const baixa = await tx.produto.updateMany({
          where: {
            id: item.produtoId,
            status: {
              in: data.statusPermitidos,
            },
            estoque: {
              gte: item.quantidade,
            },
          },
          data: {
            estoque: {
              decrement: item.quantidade,
            },
          },
        });

        if (baixa.count === 0) {
          throw new EstoqueEsgotadoError(
            item.produtoId
          );
        }

        await tx.produto.updateMany({
          where: {
            id: item.produtoId,
          },
          data: {
            status: "DISPONIVEL",
          },
        });

        await tx.produto.updateMany({
          where: {
            id: item.produtoId,
            estoque: {
              lte: 0,
            },
          },
          data: {
            status: "VENDIDO",
          },
        });
      }

      const pedido = await tx.pedido.create({
        data: {
          usuarioId: data.usuarioId,
          enderecoId: data.enderecoId,
          status: data.status,
          frete: data.frete,
          total: data.total,
          formaPagamento: data.formaPagamento,
          itens: {
            create: data.itens.map((item) => ({
              produtoId: item.produtoId,
              quantidade: item.quantidade,
              precoUnitario: item.precoUnitario,
            })),
          },
        },
      });

      await tx.checkoutSessao.update({
        where: {
          id: data.checkoutSessaoId,
        },
        data: {
          status: "CONCLUIDA",
          pedidoId: pedido.id,
        },
      });

      await tx.carrinhoItem.deleteMany({
        where: {
          carrinho: {
            usuarioId: data.usuarioId,
          },
          produtoId: {
            in: data.itens.map(
              (item) => item.produtoId
            ),
          },
        },
      });

      return pedido;
    });
  }

  async findById(id: string) {
    return prisma.pedido.findUnique({
      where: {
        id,
      },
      include: this.includeRelations(),
    });
  }

  async findManyByUsuarioId(
    usuarioId: string
  ) {
    return prisma.pedido.findMany({
      where: {
        usuarioId,
      },
      include: this.includeRelations(),
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  /**
   * Só pedidos efetivamente pagos — `PIX_PENDENTE` (ainda não pago) e
   * `CANCELADO` ficam de fora de qualquer métrica de faturamento.
   */
  async findPagosNoPeriodo(
    dataInicial?: Date,
    dataFinal?: Date
  ) {
    const where: Record<string, unknown> = {
      status: {
        in: ["PAGO", "ENVIADO", "ENTREGUE"],
      },
    };

    if (dataInicial || dataFinal) {
      const createdAt: Record<string, Date> = {};

      if (dataInicial) {
        createdAt.gte = dataInicial;
      }

      if (dataFinal) {
        createdAt.lte = dataFinal;
      }

      where.createdAt = createdAt;
    }

    return prisma.pedido.findMany({
      where,
      include: this.includeRelations(),
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  private includeRelations() {
    return {
      endereco: true,
      itens: {
        include: {
          produto: true,
        },
      },
    };
  }
}
