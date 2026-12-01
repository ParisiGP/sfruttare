import { prisma } from "@/lib/prisma";

import type { CondicaoProduto } from "../produto.types";
import { wherePublicoVisivel } from "../produtoVitrine";
import type { CatalogoOrdem } from "./catalogo.types";

export type CatalogoWhere = {
  categoriaIds: string[];
  /** Valores crus de `tamanho` gravados no banco. */
  tamanhosBrutos: string[];
  condicoes: CondicaoProduto[];
  precoMin: number | null;
  precoMax: number | null;
};

function montarWhere(filtro: CatalogoWhere) {
  return {
    ...wherePublicoVisivel(),
    ...(filtro.categoriaIds.length > 0
      ? { categoriaId: { in: filtro.categoriaIds } }
      : {}),
    ...(filtro.tamanhosBrutos.length > 0
      ? { tamanho: { in: filtro.tamanhosBrutos } }
      : {}),
    ...(filtro.condicoes.length > 0
      ? { condicao: { in: filtro.condicoes } }
      : {}),
    ...(filtro.precoMin !== null ||
    filtro.precoMax !== null
      ? {
          preco: {
            ...(filtro.precoMin !== null
              ? { gte: filtro.precoMin }
              : {}),
            ...(filtro.precoMax !== null
              ? { lt: filtro.precoMax }
              : {}),
          },
        }
      : {}),
  };
}

function montarOrdem(ordem: CatalogoOrdem) {
  if (ordem === "menor-preco") {
    return [
      { preco: "asc" as const },
      { createdAt: "desc" as const },
    ];
  }

  if (ordem === "maior-preco") {
    return [
      { preco: "desc" as const },
      { createdAt: "desc" as const },
    ];
  }

  return [{ createdAt: "desc" as const }];
}

const includeCard = {
  categoria: {
    select: {
      nome: true,
    },
  },
  imagens: {
    orderBy: {
      ordem: "asc" as const,
    },
  },
};

export class CatalogoRepository {
  /**
   * Só as colunas usadas pelos filtros, de todas as peças visíveis: base
   * para montar as opções com contagem. ~1 mil linhas pequenas.
   */
  async findFacetas() {
    return prisma.produto.findMany({
      where: wherePublicoVisivel(),
      select: {
        categoriaId: true,
        tamanho: true,
        condicao: true,
        preco: true,
        categoria: {
          select: {
            nome: true,
          },
        },
      },
    });
  }

  async findPagina(
    filtro: CatalogoWhere,
    ordem: CatalogoOrdem,
    limite: number
  ) {
    return prisma.produto.findMany({
      where: montarWhere(filtro),
      include: includeCard,
      orderBy: montarOrdem(ordem),
      take: limite,
    });
  }

  /** Mesma categoria, mais recentes primeiro, sem a própria peça. */
  async findRelacionados(
    produtoId: string,
    categoriaId: string,
    limite: number
  ) {
    return prisma.produto.findMany({
      where: {
        ...wherePublicoVisivel(),
        categoriaId,
        id: {
          not: produtoId,
        },
      },
      include: includeCard,
      orderBy: {
        createdAt: "desc",
      },
      take: limite,
    });
  }
}
