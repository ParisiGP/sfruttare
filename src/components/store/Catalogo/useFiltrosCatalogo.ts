"use client";

import {
  useOptimistic,
  useTransition,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import { PARAMETROS_CATALOGO } from "@/modules/produto/catalogo/catalogo.filtros";
import type { CatalogoFiltros } from "@/modules/produto/catalogo/catalogo.types";

type DimensaoLista =
  | "categorias"
  | "tamanhos"
  | "condicoes";

function montarQuery(filtros: CatalogoFiltros) {
  const params = new URLSearchParams();

  if (filtros.categorias.length > 0) {
    params.set(
      PARAMETROS_CATALOGO.categorias,
      filtros.categorias.join(",")
    );
  }

  if (filtros.tamanhos.length > 0) {
    params.set(
      PARAMETROS_CATALOGO.tamanhos,
      filtros.tamanhos.join(",")
    );
  }

  if (filtros.condicoes.length > 0) {
    params.set(
      PARAMETROS_CATALOGO.condicoes,
      filtros.condicoes.join(",")
    );
  }

  if (filtros.faixaPreco) {
    params.set(
      PARAMETROS_CATALOGO.faixaPreco,
      filtros.faixaPreco
    );
  }

  if (filtros.ordem !== "novidades") {
    params.set(
      PARAMETROS_CATALOGO.ordem,
      filtros.ordem
    );
  }

  if (filtros.pagina > 1) {
    params.set(
      PARAMETROS_CATALOGO.pagina,
      String(filtros.pagina)
    );
  }

  return params.toString();
}

/**
 * Filtros dinâmicos do catálogo: cada mudança vai direto para a URL (dá
 * para compartilhar o link e voltar no navegador) e o servidor devolve a
 * lista nova. Enquanto carrega, a tela já mostra a escolha marcada.
 */
export function useFiltrosCatalogo(
  filtros: CatalogoFiltros
) {
  const router = useRouter();
  const pathname = usePathname();
  const [carregando, iniciarTransicao] =
    useTransition();

  const [filtrosVisiveis, definirOtimista] =
    useOptimistic(filtros);

  function aplicar(
    mudancas: Partial<CatalogoFiltros>
  ) {
    const proximos: CatalogoFiltros = {
      ...filtrosVisiveis,
      pagina: 1,
      ...mudancas,
    };

    const query = montarQuery(proximos);

    iniciarTransicao(() => {
      definirOtimista(proximos);
      router.replace(
        query ? `${pathname}?${query}` : pathname,
        { scroll: false }
      );
    });
  }

  function alternar(
    dimensao: DimensaoLista,
    valor: string
  ) {
    const atuais =
      filtrosVisiveis[dimensao] as string[];

    const proximos = atuais.includes(valor)
      ? atuais.filter((item) => item !== valor)
      : [...atuais, valor];

    aplicar({
      [dimensao]: proximos,
    } as Partial<CatalogoFiltros>);
  }

  function limpar() {
    aplicar({
      categorias: [],
      tamanhos: [],
      condicoes: [],
      faixaPreco: null,
    });
  }

  const quantidadeAtivos =
    filtrosVisiveis.categorias.length +
    filtrosVisiveis.tamanhos.length +
    filtrosVisiveis.condicoes.length +
    (filtrosVisiveis.faixaPreco ? 1 : 0);

  return {
    filtros: filtrosVisiveis,
    carregando,
    quantidadeAtivos,
    aplicar,
    alternar,
    limpar,
  };
}
