import { PedidoRepository } from "./pedido.repository";
import { criarPedidoSchema } from "./pedido.schema";
import type {
  PedidoResumo,
  PedidoStatus,
} from "./pedido.types";

export type CheckoutSessaoParaPedido = {
  id: string;
  status: string;
  usuarioId: string;
  enderecoId: string;
  frete: unknown;
  itens: {
    produtoId: string;
    quantidade: number;
    precoUnitario: unknown;
  }[];
};

export class PedidoService {
  constructor(
    private pedidoRepository =
      new PedidoRepository()
  ) { }

  /**
   * Cria o Pedido a partir do que foi cobrado na CheckoutSessao (nunca do
   * carrinho atual, que o cliente pode ter mudado durante o pagamento).
   * Chamado só pela confirmação do pagamento aprovado — o Pedido já nasce
   * com status "PAGO". Lança `EstoqueEsgotadoError` se alguma peça já
   * tiver sido vendida para outra pessoa.
   */
  async criarPedidoDoCheckout(
    sessao: CheckoutSessaoParaPedido,
    formaPagamento?: string
  ) {
    const dadosValidados =
      criarPedidoSchema.parse({
        enderecoId: sessao.enderecoId,
        frete: Number(sessao.frete),
      });

    const itens = sessao.itens.map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
      precoUnitario: Number(item.precoUnitario),
    }));

    const subtotal = itens.reduce(
      (soma, item) =>
        soma +
        item.precoUnitario * item.quantidade,
      0
    );

    return this.pedidoRepository.createAPartirDeCheckout(
      {
        checkoutSessaoId: sessao.id,
        statusPermitidos:
          sessao.status === "PENDENTE"
            ? ["RESERVADO"]
            : ["DISPONIVEL"],
        usuarioId: sessao.usuarioId,
        enderecoId: dadosValidados.enderecoId,
        status: "PAGO",
        frete: dadosValidados.frete,
        total: subtotal + dadosValidados.frete,
        formaPagamento,
        itens,
      }
    );
  }

  async listarPedidos(
    usuarioId: string
  ): Promise<PedidoResumo[]> {
    const pedidos =
      await this.pedidoRepository.findManyByUsuarioId(
        usuarioId
      );

    return pedidos.map((pedido) =>
      this.serializePedido(pedido)
    );
  }

  async obterPedido(
    id: string
  ): Promise<PedidoResumo | null> {
    const pedido =
      await this.pedidoRepository.findById(id);

    return pedido
      ? this.serializePedido(pedido)
      : null;
  }

  private serializePedido(pedido: {
    id: string;
    status: string;
    frete: unknown;
    total: unknown;
    createdAt: Date;
    itens: {
      produto: {
        nome: string;
      };
      quantidade: number;
      precoUnitario: unknown;
    }[];
  }): PedidoResumo {
    return {
      id: pedido.id,
      status: pedido.status as PedidoStatus,
      frete: Number(pedido.frete),
      total: Number(pedido.total),
      createdAt: pedido.createdAt,
      itens: pedido.itens.map((item) => ({
        produtoNome: item.produto.nome,
        quantidade: item.quantidade,
        precoUnitario: Number(
          item.precoUnitario
        ),
      })),
    };
  }
}
