import type { Metadata } from "next";

import { PaginaInstitucional } from "@/components/store/PaginaInstitucional/PaginaInstitucional";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Quais dados a Sfruttare Brechó coleta, para que usa, com quem compartilha e como exercer seus direitos pela LGPD.",
};

export default function PoliticaDePrivacidadePage() {
  return (
    <PaginaInstitucional titulo="Política de privacidade">
      <p>
        Esta política explica quais dados pessoais
        a Sfruttare Brechó coleta, para que usa e
        como você pode exercer seus direitos,
        conforme a Lei Geral de Proteção de Dados
        (Lei 13.709/2018).
      </p>

      <h2>Quais dados coletamos</h2>
      <ul>
        <li>
          <strong>Cadastro:</strong> nome, e-mail
          e senha. A senha é guardada de forma
          criptografada; nem a nossa equipe tem
          acesso a ela.
        </li>
        <li>
          <strong>Compras pelo site:</strong>{" "}
          endereço de entrega, itens do carrinho e
          histórico de pedidos.
        </li>
        <li>
          <strong>Newsletter:</strong> o e-mail
          que você informar ao se inscrever.
        </li>
        <li>
          <strong>Atendimento presencial:</strong>{" "}
          nome e, quando você informa, telefone e
          e-mail, para registrar a venda ou a
          reserva de uma peça.
        </li>
      </ul>
      <p>
        Não recebemos nem guardamos os dados do
        seu cartão: o pagamento é feito
        diretamente no ambiente do Mercado Pago.
      </p>

      <h2>Para que usamos</h2>
      <ul>
        <li>
          Processar e entregar os seus pedidos e
          falar com você sobre eles.
        </li>
        <li>
          Calcular o frete e emitir as etiquetas
          de envio.
        </li>
        <li>
          Registrar vendas, reservas, trocas e
          devoluções.
        </li>
        <li>
          Enviar novidades da marca, somente se
          você se inscreveu na newsletter.
        </li>
      </ul>

      <h2>Com quem compartilhamos</h2>
      <p>
        Apenas com os serviços necessários para a
        compra funcionar: o Mercado Pago, para o
        pagamento; a plataforma de frete e as
        transportadoras, para calcular e realizar
        a entrega; e os provedores de hospedagem e
        de banco de dados do site. Não vendemos
        seus dados e não os compartilhamos para
        fins de marketing de terceiros.
      </p>

      <h2>Cookies</h2>
      <p>
        Usamos apenas os cookies necessários para
        o site funcionar, como o que mantém você
        conectado à sua conta.
      </p>

      <h2>Por quanto tempo guardamos</h2>
      <p>
        Enquanto a sua conta estiver ativa ou
        enquanto for necessário para cumprir
        obrigações legais, como os registros de
        vendas exigidos pela legislação fiscal.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode pedir, a qualquer momento, para
        consultar, corrigir ou excluir os seus
        dados, ou para sair da newsletter. Basta
        escrever para{" "}
        <a href={CONTATO_LOJA.emailHref}>
          {CONTATO_LOJA.email}
        </a>{" "}
        ou chamar no{" "}
        <a
          href={CONTATO_LOJA.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp {CONTATO_LOJA.telefone}
        </a>
        .
      </p>
    </PaginaInstitucional>
  );
}
