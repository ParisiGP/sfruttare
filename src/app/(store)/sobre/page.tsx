import type { Metadata } from "next";
import Link from "next/link";

import { PaginaInstitucional } from "@/components/store/PaginaInstitucional/PaginaInstitucional";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

export const metadata: Metadata = {
  title: {
    absolute:
      "Conheça a Sfruttare | Brechó com Curadoria",
  },
  description:
    "A Sfruttare é um brechó com curadoria de moda no Jardim Japão, Zona Norte de São Paulo: roupas femininas, bolsas, sapatos e acessórios novos e seminovos.",
};

export default function SobrePage() {
  return (
    <PaginaInstitucional titulo="Sobre a Sfruttare">
      <p>
        A Sfruttare é um brechó com curadoria de
        moda, com referência no{" "}
        {CONTATO_LOJA.bairro}, na{" "}
        {CONTATO_LOJA.regiao}.
      </p>

      <p>
        Nossa seleção reúne roupas femininas,
        bolsas, sapatos e acessórios novos e
        seminovos, com propostas populares,
        premium e de luxo.
      </p>

      <h2>Como escolhemos as peças</h2>
      <p>
        Cada peça é escolhida uma a uma. Antes de
        entrar no acervo, ela é avaliada quanto ao
        estado de conservação, e tudo o que
        encontramos fica registrado na página dela:
        a condição (nova, seminova ou usada), o
        tamanho, a composição do tecido, quando
        conhecida, e os sinais de uso ou pequenas
        avarias, quando existem.
      </p>

      <h2>Moda circular</h2>
      <p>
        Valorizamos a moda circular, o estilo
        pessoal e a possibilidade de dar novas
        histórias a peças selecionadas. Comprar em
        brechó é encontrar peças com personalidade
        e prolongar a vida de quem já foi feito
        para durar.
      </p>

      <h2>Como comprar</h2>
      <p>
        Conheça o nosso{" "}
        <Link href="/pecas">acervo</Link>, veja as
        características de cada peça disponível e
        encontre novas possibilidades para o seu
        guarda-roupa. Também atendemos
        presencialmente, com hora marcada: veja
        como agendar na página de{" "}
        <Link href="/contato">contato</Link>.
      </p>
    </PaginaInstitucional>
  );
}
