import type { CondicaoProduto } from "./produto.types";

/** Rótulo da condição da peça, igual em toda a loja. */
export const CONDICAO_LABEL: Record<CondicaoProduto, string> = {
  NOVO: "Novo",
  SEMINOVO: "Seminovo",
  USADO: "Usado",
};
