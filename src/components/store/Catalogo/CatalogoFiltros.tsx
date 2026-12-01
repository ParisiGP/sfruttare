"use client";

import type {
  CatalogoFiltros as Filtros,
  CatalogoOpcao,
  CatalogoOpcoes,
} from "@/modules/produto/catalogo/catalogo.types";

import styles from "./Catalogo.module.css";

type CatalogoFiltrosProps = {
  filtros: Filtros;
  opcoes: CatalogoOpcoes;
  onAlternar: (
    dimensao: "categorias" | "tamanhos" | "condicoes",
    valor: string
  ) => void;
  onFaixaPreco: (valor: string | null) => void;
};

type GrupoProps = {
  titulo: string;
  opcoes: CatalogoOpcao[];
  selecionados: string[];
  onClick: (valor: string) => void;
  /** Tamanhos ficam como pílulas lado a lado; o resto, em lista. */
  formato: "lista" | "pilulas";
};

function GrupoFiltro({
  titulo,
  opcoes,
  selecionados,
  onClick,
  formato,
}: GrupoProps) {
  if (opcoes.length === 0) {
    return null;
  }

  return (
    <fieldset className={styles.grupo}>
      <legend className={styles.grupoTitulo}>
        {titulo}
      </legend>

      <div
        className={
          formato === "pilulas"
            ? styles.pilulas
            : styles.lista
        }
      >
        {opcoes.map((opcao) => {
          const ativo = selecionados.includes(
            opcao.valor
          );

          const vazio = opcao.total === 0 && !ativo;

          return (
            <button
              key={opcao.valor}
              type="button"
              className={`${styles.opcao} ${
                ativo ? styles.opcaoAtiva : ""
              }`}
              aria-pressed={ativo}
              disabled={vazio}
              onClick={() => onClick(opcao.valor)}
            >
              <span>{opcao.rotulo}</span>
              <span className={styles.opcaoTotal}>
                {opcao.total}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function CatalogoFiltros({
  filtros,
  opcoes,
  onAlternar,
  onFaixaPreco,
}: CatalogoFiltrosProps) {
  return (
    <div className={styles.filtros}>
      <GrupoFiltro
        titulo="Categoria"
        formato="lista"
        opcoes={opcoes.categorias}
        selecionados={filtros.categorias}
        onClick={(valor) =>
          onAlternar("categorias", valor)
        }
      />

      <GrupoFiltro
        titulo="Tamanho"
        formato="pilulas"
        opcoes={opcoes.tamanhos}
        selecionados={filtros.tamanhos}
        onClick={(valor) =>
          onAlternar("tamanhos", valor)
        }
      />

      <GrupoFiltro
        titulo="Preço"
        formato="lista"
        opcoes={opcoes.faixasPreco}
        selecionados={
          filtros.faixaPreco
            ? [filtros.faixaPreco]
            : []
        }
        onClick={(valor) =>
          onFaixaPreco(
            filtros.faixaPreco === valor
              ? null
              : valor
          )
        }
      />

      <GrupoFiltro
        titulo="Condição"
        formato="lista"
        opcoes={opcoes.condicoes}
        selecionados={filtros.condicoes}
        onClick={(valor) =>
          onAlternar("condicoes", valor)
        }
      />
    </div>
  );
}
