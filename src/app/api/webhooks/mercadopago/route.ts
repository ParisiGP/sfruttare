import type { NextRequest } from "next/server";
import { WebhookSignatureValidator } from "mercadopago";

import { ConfirmacaoPagamentoService } from "@/modules/pagamento/confirmacaoPagamento.service";

const confirmacaoPagamentoService =
  new ConfirmacaoPagamentoService();

type NotificacaoMercadoPago = {
  type?: string;
  data?: {
    id?: string;
  };
};

export async function POST(request: NextRequest) {
  const secret =
    process.env.MERCADOPAGO_WEBHOOK_SECRET;

  if (!secret) {
    console.error(
      "[webhook:mercadopago] MERCADOPAGO_WEBHOOK_SECRET não configurado."
    );

    // Não há como validar a origem da notificação sem o secret. Responde
    // 200 pra não entrar em loop de retentativa do Mercado Pago, mas não
    // processa nada.
    return new Response(null, { status: 200 });
  }

  try {
    WebhookSignatureValidator.validate({
      xSignature: request.headers.get(
        "x-signature"
      ),
      xRequestId: request.headers.get(
        "x-request-id"
      ),
      dataId: request.nextUrl.searchParams.get(
        "data.id"
      ),
      secret,
    });
  } catch (error) {
    console.error(
      "[webhook:mercadopago] Assinatura inválida.",
      error
    );

    return new Response(null, { status: 401 });
  }

  let notificacao: NotificacaoMercadoPago;

  try {
    notificacao = await request.json();
  } catch {
    return new Response(null, { status: 200 });
  }

  if (
    notificacao.type !== "payment" ||
    !notificacao.data?.id
  ) {
    // Outros tópicos (merchant_order, etc.) não interessam a este fluxo.
    return new Response(null, { status: 200 });
  }

  try {
    await confirmacaoPagamentoService.processar(
      notificacao.data.id
    );

    return new Response(null, { status: 200 });
  } catch (error) {
    console.error(
      "[webhook:mercadopago] Erro ao processar notificação.",
      error
    );

    // 500 faz o Mercado Pago retentar — apropriado para falhas
    // possivelmente transitórias (rede, banco).
    return new Response(null, { status: 500 });
  }
}
