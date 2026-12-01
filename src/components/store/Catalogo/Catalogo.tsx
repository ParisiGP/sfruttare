"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

import type {
  CatalogoFiltros as Filtros,
  CatalogoOrdem,
  CatalogoResultado,
} from "@/modules/produto/catalogo/catalogo.types";
import {
  FAIXAS_PRECO,
  ORDENS,
} from "@/modules/produto/catalogo/catalogo.filtros";
import { CONDICAO_LABEL } from "@/modules/produto/produto.labels";
import { ProdutoVitrineCard } from "@/components/store/ProdutoVitrineCard/ProdutoVitrineCard";
import { Ornamento } from "@/components/store/Ornamento/Ornamento";

import { CatalogoFiltros } from "./CatalogoFiltros";
import { useFiltrosCatalogo } from "./useFiltrosCatalogo";
import styles from "./Catalogo.module.css";

type CatalogoProps = {
  filtros: Filtros;
  resultado: CatalogoResultado;
};

type Chip = {
  chave: string;
  rotulo: string;
  remover: () => void;
};

function textoQuantidade(total: number) {
  return total === 1
    ? "1 peça"
    : `${total.toLocaleString("pt-BR")} peças`;
}

export function Catalogo({
  filtros: filtrosServidor,
  resultado,
}: CatalogoProps) {
  const {
    filtros,
    carregando,
    quantidadeAtivos,
    aplicar,
    alternar,
    limpar,
  } = useFiltrosCatalogo(filtrosServidor);

  const [gavetaAberta, setGavetaAberta] =
    useState(false);

  // Gaveta aberta no celular: a página de trás não rola.
  useEffect(() => {
    document.body.style.overflow = gavetaAberta
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [gavetaAberta]);

  const { opcoes } = resultado;

  const rotuloCategoria = (id: string) =>
    opcoes.categorias.find((item) => item.valor === id)
      ?.rotulo ?? "Categoria";

  const chips: Chip[] = [
    ...filtros.categorias.map((id) => ({
      chave: `categoria-${id}`,
      rotulo: rotuloCategoria(id),
      remover: () => alternar("categorias", id),
    })),
    ...filtros.tamanhos.map((tamanho) => ({
      chave: `tamanho-${tamanho}`,
      rotulo: `Tam. ${tamanho}`,
      remover: () => alternar("tamanhos", tamanho),
    })),
    ...(filtros.faixaPreco
      ? [
          {
            chave: "preco",
            rotulo:
              FAIXAS_PRECO.find(
                (faixa) =>
                  faixa.valor === filtros.faixaPreco
              )?.rotulo ?? "Preço",
            remover: () =>
              aplicar({ faixaPreco: null }),
          },
        ]
      : []),
    ...filtros.condicoes.map((condicao) => ({
      chave: `condicao-${condicao}`,
      rotulo: CONDICAO_LABEL[condicao],
      remover: () =>
        alternar("condicoes", condicao),
    })),
  ];

  const acervoVazio =
    resultado.total === 0 && quantidadeAtivos === 0;

  if (acervoVazio && !carregando) {
    return (
      <div className={styles.vazio}>
        <p className={styles.eyebrow}>Sfruttare</p>
        <h1>Novidades a caminho</h1>
        <Ornamento className={styles.divider} />
        <p className={styles.vazioMensagem}>
          Estamos preparando as próximas peças do
          acervo. Volte em breve.
        </p>
      </div>
    );
  }

  const filtrosProps = {
    filtros,
    opcoes,
    onAlternar: alternar,
    onFaixaPreco: (valor: string | null) =>
      aplicar({ faixaPreco: valor }),
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Sfruttare</p>
        <h1>Peças</h1>
        <Ornamento className={styles.divider} />
        <p className={styles.description}>
          Roupas e acessórios novos e seminovos,
          selecionados um a um. Filtre por categoria,
          tamanho, preço e condição.
        </p>
      </header>

      <div className={styles.barra}>
        <button
          type="button"
          className={styles.botaoFiltros}
          onClick={() => setGavetaAberta(true)}
        >
          <SlidersHorizontal
            size={16}
            strokeWidth={1.8}
          />
          Filtros
          {quantidadeAtivos > 0 && (
            <span className={styles.contador}>
              {quantidadeAtivos}
            </span>
          )}
        </button>

        <p
          className={styles.total}
          aria-live="polite"
        >
          {carregando
            ? "Atualizando..."
            : textoQuantidade(resultado.total)}
        </p>

        <label className={styles.ordenar}>
          <span>Ordenar por</span>
          <select
            value={filtros.ordem}
            onChange={(event) =>
              aplicar({
                ordem: event.target
                  .value as CatalogoOrdem,
              })
            }
          >
            {ORDENS.map((ordem) => (
              <option
                key={ordem.valor}
                value={ordem.valor}
              >
                {ordem.rotulo}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <div className={styles.chips}>
          {chips.map((chip) => (
            <button
              key={chip.chave}
              type="button"
              className={styles.chip}
              onClick={chip.remover}
              aria-label={`Remover filtro ${chip.rotulo}`}
            >
              {chip.rotulo}
              <X size={14} strokeWidth={2} />
            </button>
          ))}

          <button
            type="button"
            className={styles.limpar}
            onClick={limpar}
          >
            Limpar filtros
          </button>
        </div>
      )}

      <div className={styles.corpo}>
        <aside
          className={styles.lateral}
          aria-label="Filtros"
        >
          <CatalogoFiltros {...filtrosProps} />
        </aside>

        <section
          className={`${styles.resultados} ${
            carregando ? styles.carregando : ""
          }`}
          aria-busy={carregando}
        >
          {resultado.total === 0 ? (
            <div className={styles.semResultado}>
              <h2>Nenhuma peça com esses filtros</h2>
              <p>
                Tente tirar um dos filtros ou ver
                todo o acervo.
              </p>
              <button
                type="button"
                className={styles.limpar}
                onClick={limpar}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {resultado.produtos.map((produto) => (
                  <ProdutoVitrineCard
                    key={produto.id}
                    produto={produto}
                  />
                ))}
              </div>

              {resultado.temMais && (
                <div className={styles.maisWrapper}>
                  <p>
                    Mostrando{" "}
                    {resultado.produtos.length} de{" "}
                    {resultado.total.toLocaleString(
                      "pt-BR"
                    )}
                  </p>
                  <button
                    type="button"
                    className={styles.botaoMais}
                    disabled={carregando}
                    onClick={() =>
                      aplicar({
                        pagina: filtros.pagina + 1,
                      })
                    }
                  >
                    {carregando
                      ? "Carregando..."
                      : "Ver mais peças"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <div
        className={`${styles.gavetaFundo} ${
          gavetaAberta ? styles.gavetaFundoAberto : ""
        }`}
        onClick={() => setGavetaAberta(false)}
        aria-hidden="true"
      />

      <div
        className={`${styles.gaveta} ${
          gavetaAberta ? styles.gavetaAberta : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Filtros"
        inert={!gavetaAberta}
      >
        <div className={styles.gavetaTopo}>
          <h2>Filtros</h2>
          <button
            type="button"
            className={styles.fechar}
            onClick={() => setGavetaAberta(false)}
            aria-label="Fechar filtros"
          >
            <X size={20} strokeWidth={1.8} />
          </button>
        </div>

        <div className={styles.gavetaConteudo}>
          <CatalogoFiltros {...filtrosProps} />
        </div>

        <div className={styles.gavetaRodape}>
          {quantidadeAtivos > 0 && (
            <button
              type="button"
              className={styles.limpar}
              onClick={limpar}
            >
              Limpar
            </button>
          )}
          <button
            type="button"
            className={styles.botaoVer}
            onClick={() => setGavetaAberta(false)}
          >
            {carregando
              ? "Atualizando..."
              : `Ver ${textoQuantidade(resultado.total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
