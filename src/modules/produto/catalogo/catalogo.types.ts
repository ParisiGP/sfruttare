import type {
  CondicaoProduto,
  ProdutoVitrineResumo,
} from "../produto.types";

export type CatalogoOrdem =
  | "novidades"
  | "menor-preco"
  | "maior-preco";

/** Filtros da página /pecas, lidos da URL. */
export type CatalogoFiltros = {
  categorias: string[];
  tamanhos: string[];
  condicoes: CondicaoProduto[];
  faixaPreco: string | null;
  ordem: CatalogoOrdem;
  pagina: number;
};

export type CatalogoOpcao = {
  valor: string;
  rotulo: string;
  /** Quantas peças aparecem se esta opção for escolhida (com os outros filtros). */
  total: number;
};

export type CatalogoOpcoes = {
  categorias: CatalogoOpcao[];
  tamanhos: CatalogoOpcao[];
  condicoes: CatalogoOpcao[];
  faixasPreco: CatalogoOpcao[];
};

export type CatalogoResultado = {
  produtos: ProdutoVitrineResumo[];
  total: number;
  temMais: boolean;
  opcoes: CatalogoOpcoes;
};
