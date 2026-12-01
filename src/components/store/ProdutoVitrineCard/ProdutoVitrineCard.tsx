"use client";

import Link from "next/link";

import type { ProdutoVitrineResumo } from "@/modules/produto/produto.types";
import { CONDICAO_LABEL } from "@/modules/produto/produto.labels";
import { useImageCarousel } from "@/hooks/useImageCarousel";
import { formatarPreco } from "@/lib/formatarPreco";

import styles from "./ProdutoVitrineCard.module.css";


type ProdutoVitrineCardProps = {
  produto: ProdutoVitrineResumo;
  onClick?: () => void;
};

export function ProdutoVitrineCard({
  produto,
  onClick,
}: ProdutoVitrineCardProps) {
  const precoFormatado =
    formatarPreco(produto.preco);

  const {
    imagemAtual,
    setImagemAtual,
    proximaImagem,
    imagemAnterior,
    touchHandlers,
  } = useImageCarousel(produto.imagens.length, {
    autoPlayMs: 30000,
  });

  const imagemPrincipal =
    produto.imagens[imagemAtual];

  const possuiVariasImagens =
    produto.imagens.length > 1;

  function pararPropagacao(
    event: React.MouseEvent
  ) {
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <Link
      href={`/produto/${produto.slug}`}
      className={styles.card}
      onClick={onClick}
    >
      <article>
        {imagemPrincipal ? (
          <div
            className={styles.imageWrapper}
            {...touchHandlers}
          >
            <img
              className={styles.image}
              src={imagemPrincipal.url}
              alt={produto.nome}
              style={{
                transform: `
      translate(${imagemPrincipal.offsetX}px, ${imagemPrincipal.offsetY}px)
      scale(${imagemPrincipal.zoom})
    `,
              }}
            />

            {possuiVariasImagens && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowLeft}`}
                  onClick={(event) => {
                    pararPropagacao(event);
                    imagemAnterior();
                  }}
                  aria-label="Imagem anterior"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowRight}`}
                  onClick={(event) => {
                    pararPropagacao(event);
                    proximaImagem();
                  }}
                  aria-label="Próxima imagem"
                >
                  ›
                </button>

                <div className={styles.indicators}>
                  {produto.imagens.map(
                    (imagem, index) => (
                      <button
                        key={imagem.id}
                        type="button"
                        className={`${styles.indicator} ${
                          index === imagemAtual
                            ? styles.active
                            : ""
                        }`}
                        aria-label={`Ver imagem ${index + 1}`}
                        onClick={(event) => {
                          pararPropagacao(event);
                          setImagemAtual(index);
                        }}
                      />
                    )
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className={styles.imagePlaceholder}>
            <span>Foto em breve</span>
          </div>
        )}

        <div className={styles.content}>
          <span className={styles.categoria}>
            {produto.categoria.nome}
          </span>

          <h3 className={styles.nome}>{produto.nome}</h3>

          {(produto.tamanho || produto.condicao) && (
            <span className={styles.atributos}>
              {[
                produto.tamanho &&
                  `Tam. ${produto.tamanho}`,
                produto.condicao &&
                  CONDICAO_LABEL[produto.condicao],
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}

          <div className={styles.rodape}>
            <strong className={styles.preco}>
              {precoFormatado}
            </strong>

            {produto.pecaUnica && (
              <span className={styles.seloUnica}>
                Peça única
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
