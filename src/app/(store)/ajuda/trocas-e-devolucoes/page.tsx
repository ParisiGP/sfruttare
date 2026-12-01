import type { Metadata } from "next";

import { PaginaInstitucional } from "@/components/store/PaginaInstitucional/PaginaInstitucional";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

export const metadata: Metadata = {
  title: "Trocas e Devoluções",
  description:
    "Política de trocas e devoluções da Sfruttare Brechó: direito de arrependimento em até 7 dias nas compras pelo site e o que fazer se a peça chegar diferente do anúncio.",
};

export default function TrocasEDevolucoesPage() {
  return (
    <PaginaInstitucional titulo="Trocas e devoluções">
      <h2>Compras pelo site: direito de arrependimento</h2>
      <p>
        Nas compras feitas pelo site, você pode
        desistir da compra em até 7 dias corridos,
        contados a partir do dia em que recebeu a
        peça, sem precisar justificar o motivo,
        conforme o artigo 49 do Código de Defesa
        do Consumidor.
      </p>
      <p>
        Para isso, a peça deve voltar nas mesmas
        condições em que foi recebida: sem sinais
        de uso além dos já descritos no anúncio,
        sem lavagem ou ajustes e, se tiver, com a
        etiqueta da Sfruttare. Depois que a peça
        chega e é conferida, devolvemos o valor
        pago, incluindo o frete de envio, pela
        mesma forma de pagamento usada na compra.
      </p>

      <h2>Peça diferente do anúncio ou com defeito</h2>
      <p>
        Se a peça chegar com um defeito ou avaria
        que não estava descrito na página dela, ou
        se for diferente do anunciado, fale com a
        gente assim que perceber. Avaliamos o caso
        e oferecemos a troca por outra peça, o
        abatimento no preço ou a devolução do
        valor, como prevê o Código de Defesa do
        Consumidor.
      </p>

      <h2>Troca por outra peça</h2>
      <p>
        Como a maioria das peças é única, a troca
        por tamanho ou modelo depende de termos
        uma peça equivalente disponível no acervo.
        Se não houver, você pode escolher outra
        peça ou, dentro do prazo de
        arrependimento, receber o valor de volta.
      </p>

      <h2>Compras no atendimento presencial</h2>
      <p>
        O direito de arrependimento de 7 dias vale
        para compras feitas fora do
        estabelecimento, como as do site. Nas
        compras presenciais, trocas são
        combinadas no momento da compra, e peças
        com defeito não informado continuam
        cobertas pelo Código de Defesa do
        Consumidor.
      </p>

      <h2>Como solicitar</h2>
      <ul>
        <li>
          Fale com a gente pelo{" "}
          <a
            href={CONTATO_LOJA.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp {CONTATO_LOJA.telefone}
          </a>{" "}
          ou pelo e-mail{" "}
          <a href={CONTATO_LOJA.emailHref}>
            {CONTATO_LOJA.email}
          </a>
          .
        </li>
        <li>
          Informe o número do pedido e a
          referência da peça e, se for o caso,
          envie fotos do problema.
        </li>
        <li>
          Nós orientamos como devolver a peça.
        </li>
      </ul>
    </PaginaInstitucional>
  );
}
