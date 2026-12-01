import { PedidoService } from "@/modules/pedido/pedido.service";
import { EstoqueEsgotadoError } from "@/modules/pedido/pedido.repository";

import { CheckoutSessaoRepository } from "./checkoutSessao.repository";
import { mapearFormaPagamento } from "./mapearFormaPagamento";
import { MercadoPagoService } from "./pagamento.service";

const STATUS_APROVADO = "approved";

const STATUS_FINAIS_REJEITADOS = [
  "rejected",
  "cancelled",
];

/**
 * Sessões que ainda podem virar venda quando o pagamento aprovado chega.
 * EXPIRADA/CANCELADA entram porque o pagamento pode ter sido feito no
 * limite do prazo: nesse caso a venda só fecha se a peça ainda estiver
 * disponível na loja.
 */
const STATUS_QUE_ACEITAM_PAGAMENTO = [
  "PENDENTE",
  "EXPIRADA",
  "CANCELADA",
];

export type ResultadoConfirmacao =
  | "PEDIDO_CRIADO"
  | "PAGO_SEM_ESTOQUE"
  | "REJEITADO"
  | "IGNORADO";

/**
 * Processa a notificação de pagamento do Mercado Pago. Sempre reconsulta o
 * pagamento na API (nunca confia no corpo do webhook) e é idempotente: a
 * mesma notificação pode chegar várias vezes.
 */
export class ConfirmacaoPagamentoService {
  constructor(
    private mercadoPagoService =
      new MercadoPagoService(),
    private checkoutSessaoRepository =
      new CheckoutSessaoRepository(),
    private pedidoService = new PedidoService()
  ) { }

  async processar(
    paymentId: string
  ): Promise<ResultadoConfirmacao> {
    const pagamento =
      await this.mercadoPagoService.buscarPagamento(
        paymentId
      );

    const checkoutSessaoId =
      pagamento.external_reference;

    if (!checkoutSessaoId) {
      console.error(
        "[pagamento:confirmacao] Pagamento sem external_reference.",
        paymentId
      );

      return "IGNORADO";
    }

    // Uma reserva vencida que ainda não foi liberada é liberada antes,
    // para a decisão abaixo olhar o estado real da peça.
    await this.checkoutSessaoRepository.liberarExpiradas();

    const sessao =
      await this.checkoutSessaoRepository.findComItens(
        checkoutSessaoId
      );

    if (!sessao) {
      console.error(
        "[pagamento:confirmacao] CheckoutSessao não encontrada.",
        checkoutSessaoId
      );

      return "IGNORADO";
    }

    if (pagamento.status === STATUS_APROVADO) {
      if (
        !STATUS_QUE_ACEITAM_PAGAMENTO.includes(
          sessao.status
        )
      ) {
        return "IGNORADO";
      }

      return this.fecharVenda(
        sessao,
        mapearFormaPagamento(
          pagamento.payment_method_id,
          pagamento.payment_type_id
        )
      );
    }

    if (
      pagamento.status &&
      STATUS_FINAIS_REJEITADOS.includes(
        pagamento.status
      )
    ) {
      await this.checkoutSessaoRepository.encerrarPendente(
        sessao.id,
        "REJEITADA"
      );

      return "REJEITADO";
    }

    // pending, in_process, authorized, in_mediation: ainda não são
    // finais. A reserva segue valendo até o prazo.
    return "IGNORADO";
  }

  private async fecharVenda(
    sessao: NonNullable<
      Awaited<
        ReturnType<
          CheckoutSessaoRepository["findComItens"]
        >
      >
    >,
    formaPagamento: string | undefined
  ): Promise<ResultadoConfirmacao> {
    try {
      await this.pedidoService.criarPedidoDoCheckout(
        sessao,
        formaPagamento
      );

      return "PEDIDO_CRIADO";
    } catch (error) {
      if (!(error instanceof EstoqueEsgotadoError)) {
        throw error;
      }

      // Cliente pagou, mas a peça já tinha sido vendida (ex.: pagou o
      // PIX depois do prazo e o balcão vendeu antes). Não cria pedido;
      // a sessão fica marcada para a loja estornar o pagamento.
      await this.checkoutSessaoRepository.updateStatus(
        sessao.id,
        "PAGA_SEM_ESTOQUE"
      );

      console.error(
        "[pagamento:confirmacao] PAGAMENTO APROVADO SEM ESTOQUE — estornar no Mercado Pago.",
        {
          checkoutSessaoId: sessao.id,
          produtoId: error.produtoId,
        }
      );

      return "PAGO_SEM_ESTOQUE";
    }
  }
}
