import { CONDICAO_LABEL } from "../produto.labels";
import type { CondicaoProduto } from "../produto.types";
import type {
  CatalogoFiltros,
  CatalogoOrdem,
} from "./catalogo.types";

/** Peças por "página" (o botão "Ver mais peças" soma mais um bloco). */
export const CATALOGO_POR_PAGINA = 24;

/** Faixas pensadas para os preços reais do acervo (mediana ~R$ 40). */
export const FAIXAS_PRECO = [
  { valor: "ate-30", rotulo: "Até R$ 30", min: 0, max: 30 },
  { valor: "30-50", rotulo: "R$ 30 a R$ 50", min: 30, max: 50 },
  { valor: "50-100", rotulo: "R$ 50 a R$ 100", min: 50, max: 100 },
  { valor: "100-200", rotulo: "R$ 100 a R$ 200", min: 100, max: 200 },
  { valor: "acima-200", rotulo: "Acima de R$ 200", min: 200, max: null },
] as const;

export type FaixaPreco = (typeof FAIXAS_PRECO)[number];

export const CONDICOES: {
  valor: CondicaoProduto;
  rotulo: string;
}[] = (["NOVO", "SEMINOVO", "USADO"] as const).map(
  (valor) => ({ valor, rotulo: CONDICAO_LABEL[valor] })
);

export const ORDENS: {
  valor: CatalogoOrdem;
  rotulo: string;
}[] = [
  { valor: "novidades", rotulo: "Novidades" },
  { valor: "menor-preco", rotulo: "Menor preço" },
  { valor: "maior-preco", rotulo: "Maior preço" },
];

/** Nomes dos parâmetros na URL — os mesmos para ler e para escrever. */
export const PARAMETROS_CATALOGO = {
  categorias: "categoria",
  tamanhos: "tamanho",
  condicoes: "condicao",
  faixaPreco: "preco",
  ordem: "ordem",
  pagina: "pagina",
} as const;

type ParametrosBusca = Record<
  string,
  string | string[] | undefined
>;

function lerLista(valor: string | string[] | undefined) {
  const texto = Array.isArray(valor)
    ? valor.join(",")
    : valor ?? "";

  return texto
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function lerTexto(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

export function faixaPorValor(valor: string | null) {
  return (
    FAIXAS_PRECO.find((faixa) => faixa.valor === valor) ??
    null
  );
}

/** Converte a query da URL em filtros válidos (valor estranho é ignorado). */
export function lerFiltrosCatalogo(
  parametros: ParametrosBusca
): CatalogoFiltros {
  const condicoesValidas = new Set(
    CONDICOES.map((condicao) => condicao.valor)
  );

  const ordem = lerTexto(
    parametros[PARAMETROS_CATALOGO.ordem]
  );

  const faixa = lerTexto(
    parametros[PARAMETROS_CATALOGO.faixaPreco]
  );

  const pagina = Number(
    lerTexto(parametros[PARAMETROS_CATALOGO.pagina])
  );

  return {
    categorias: lerLista(
      parametros[PARAMETROS_CATALOGO.categorias]
    ),
    tamanhos: lerLista(
      parametros[PARAMETROS_CATALOGO.tamanhos]
    ),
    condicoes: lerLista(
      parametros[PARAMETROS_CATALOGO.condicoes]
    ).filter((valor): valor is CondicaoProduto =>
      condicoesValidas.has(valor as CondicaoProduto)
    ),
    faixaPreco: faixaPorValor(faixa ?? null)?.valor ?? null,
    ordem: ORDENS.some((item) => item.valor === ordem)
      ? (ordem as CatalogoOrdem)
      : "novidades",
    pagina:
      Number.isInteger(pagina) && pagina > 0
        ? Math.min(pagina, 50)
        : 1,
  };
}
