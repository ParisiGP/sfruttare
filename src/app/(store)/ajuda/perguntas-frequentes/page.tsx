import type { Metadata } from "next";
import Link from "next/link";

import { PaginaInstitucional } from "@/components/store/PaginaInstitucional/PaginaInstitucional";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description:
    "Como funciona a Sfruttare, estado de conservação das peças, medidas, formas de pagamento, entrega e trocas: respostas para comprar em brechó com segurança.",
};

export default function PerguntasFrequentesPage() {
  return (
    <PaginaInstitucional titulo="Perguntas frequentes">
      <h2>Sobre a Sfruttare</h2>

      <h3>O que é a Sfruttare?</h3>
      <p>
        Um brechó com curadoria de moda, com
        referência no {CONTATO_LOJA.bairro}, na{" "}
        {CONTATO_LOJA.regiao}. Reunimos roupas
        femininas, bolsas, sapatos e acessórios
        novos e seminovos, de propostas populares
        a peças premium e de luxo.
      </p>

      <h3>Como funciona a curadoria?</h3>
      <p>
        Cada peça é escolhida uma a uma e avaliada
        antes de entrar no acervo. O que
        encontramos na avaliação fica descrito na
        página da peça, para você comprar sabendo
        exatamente o que vai receber.
      </p>

      <h3>As peças são únicas?</h3>
      <p>
        Em geral, sim: a maioria das peças tem uma
        única unidade. Quando ela é vendida, sai
        do acervo.
      </p>

      <h2>Peças e estado de conservação</h2>

      <h3>As peças são novas ou seminovas?</h3>
      <p>
        Temos os dois. A página de cada peça
        informa a condição: nova, seminova ou
        usada.
      </p>

      <h3>Como sei o estado de conservação?</h3>
      <p>
        Na página da peça você encontra a condição
        e, quando existem, os sinais de uso ou
        pequenas avarias, descritos com
        transparência. Se quiser mais detalhes ou
        fotos, fale com a gente no{" "}
        <a
          href={CONTATO_LOJA.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>{" "}
        informando a referência da peça.
      </p>

      <h3>Como consulto medidas e tamanhos?</h3>
      <p>
        O tamanho aparece na página de cada peça
        e, quando já medimos, as medidas também.
        Como numeração varia entre marcas e
        épocas, se a peça ainda não tiver as
        medidas (busto, cintura, comprimento
        etc.), peça pelo{" "}
        <a
          href={CONTATO_LOJA.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>{" "}
        com a referência que medimos para você.
      </p>

      <h2>Compra e pagamento</h2>

      <h3>Como compro pelo site?</h3>
      <p>
        Escolha a peça, adicione ao carrinho e
        siga para o checkout. Para finalizar, é
        preciso ter cadastro: com ele você informa
        o endereço de entrega, escolhe o frete e
        faz o pagamento.
      </p>

      <h3>Quais são as formas de pagamento?</h3>
      <p>
        No site, cartão de crédito e PIX, com
        pagamento processado pelo Mercado Pago. No
        atendimento presencial, a forma de
        pagamento é combinada na hora.
      </p>

      <h3>Posso ver as peças pessoalmente?</h3>
      <p>
        Pode. O atendimento presencial é feito com
        hora marcada ou nos dias de atendimento
        que divulgamos. Saiba como agendar na
        página de{" "}
        <Link href="/contato">contato</Link>.
      </p>

      <h2>Entrega e trocas</h2>

      <h3>Vocês entregam em toda São Paulo?</h3>
      <p>
        Sim, e também para outras cidades do
        Brasil. O frete e o prazo são calculados
        pelo seu CEP no carrinho e no checkout,
        antes do pagamento.
      </p>

      <h3>Como funcionam trocas e devoluções?</h3>
      <p>
        Nas compras pelo site, você pode desistir
        da compra em até 7 dias corridos após
        receber a peça. Todos os detalhes estão na
        página de{" "}
        <Link href="/ajuda/trocas-e-devolucoes">
          trocas e devoluções
        </Link>
        .
      </p>

      <h2>Ainda ficou com dúvida?</h2>
      <p>
        Fale com a gente pelo{" "}
        <a
          href={CONTATO_LOJA.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp {CONTATO_LOJA.telefone}
        </a>{" "}
        ou pelos outros canais da página de{" "}
        <Link href="/contato">contato</Link>.
      </p>
    </PaginaInstitucional>
  );
}
