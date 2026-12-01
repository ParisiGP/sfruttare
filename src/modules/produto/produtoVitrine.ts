import type {
  CondicaoProduto,
  ProdutoVitrineResumo,
} from "./produto.types";

/**
 * Regra da auditoria: só peça com foto aparece na loja. Fica desligada
 * enquanto as fotos não são feitas (decisão de 01/12/2026) — sem foto, a
 * peça aparece com o aviso "Foto em breve". Para ligar, troque para
 * `true`: vale para catálogo, busca, destaques e relacionados de uma vez.
 */
export const EXIGIR_FOTO_NA_LOJA = false;

/** Filtro base de toda listagem pública (Prisma `where`). */
export function wherePublicoVisivel() {
  return {
    status: "DISPONIVEL" as const,
    ...(EXIGIR_FOTO_NA_LOJA
      ? {
          imagens: {
            some: {},
          },
        }
      : {}),
  };
}

type ProdutoComRelacoesVitrine = {
  id: string;
  nome: string;
  slug: string;
  referencia: string | null;
  preco: unknown;
  tamanho: string | null;
  condicao: CondicaoProduto | null;
  estoque: number;
  categoria: {
    nome: string;
  };
  imagens: {
    id: string;
    url: string;
    zoom: number;
    offsetX: number;
    offsetY: number;
  }[];
};

/** Único formato de card da loja: vitrine, destaques, busca e relacionados. */
export function toProdutoVitrineResumo(
  produto: ProdutoComRelacoesVitrine
): ProdutoVitrineResumo {
  return {
    id: produto.id,
    nome: produto.nome,
    slug: produto.slug,
    referencia: produto.referencia ?? "",
    preco: Number(produto.preco),
    tamanho: tamanhoPublico(produto.tamanho),
    condicao: produto.condicao,
    pecaUnica: produto.estoque === 1,
    categoria: {
      nome: produto.categoria.nome,
    },
    imagens: produto.imagens.map((imagem) => ({
      id: imagem.id,
      url: imagem.url,
      zoom: imagem.zoom,
      offsetX: imagem.offsetX,
      offsetY: imagem.offsetY,
    })),
  };
}

/**
 * Valores de tamanho que vieram da planilha mas não dizem nada ao
 * cliente ("Não identificado", "A confirmar"...). Comparação já
 * normalizada (sem acento, maiúsculas).
 */
const TAMANHOS_SEM_INFORMACAO = new Set([
  "",
  "NAO IDENTIFICADO",
  "NAO INFORMADO",
  "A CONFIRMAR",
  "TAMANHO NAO IDENTIFICADO",
  "SEM ETIQUETA",
  "SEM TAMANHO",
  "-",
]);

const TAMANHOS_UNICOS = new Set([
  "U",
  "UNICO",
  "TAMANHO UNICO",
]);

function normalizar(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

/**
 * Tamanho "de etiqueta": letras (PP, M, GG, XL), número (38, 38.5) ou
 * uma dupla deles (40/42, M/G, 40-42). Só esses viram opção de filtro.
 */
const TAMANHO_PADRAO =
  /^(?:[A-Z]{1,3}|\d{1,2}(?:[.,]5)?)(?:\s?[/-]\s?(?:[A-Z]{1,3}|\d{1,2}))?$/;

/**
 * Tamanho para mostrar na loja. Tamanho padrão sai uniformizado ("m" e
 * " M " viram "M"; "unico" vira "Único"); texto descritivo da planilha
 * ("Veste M (sem etiqueta)") sai como foi escrito. "" = não informa nada.
 */
export function tamanhoPublico(
  tamanho: string | null
) {
  const original = (tamanho ?? "")
    .replace(/\s+/g, " ")
    .trim();
  const normalizado = normalizar(original);

  if (TAMANHOS_SEM_INFORMACAO.has(normalizado)) {
    return "";
  }

  if (TAMANHOS_UNICOS.has(normalizado)) {
    return "Único";
  }

  return TAMANHO_PADRAO.test(normalizado)
    ? normalizado
    : original;
}

/** Só tamanhos padrão entram como opção no filtro do catálogo. */
export function ehTamanhoDeFiltro(rotulo: string) {
  return (
    rotulo === "Único" ||
    TAMANHO_PADRAO.test(rotulo)
  );
}
