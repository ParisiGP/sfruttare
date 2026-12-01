"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { MessageCircle, Truck } from "lucide-react";

import type { ProdutoDetalhePublico } from "@/modules/produto/produto.types";
import { CONDICAO_LABEL } from "@/modules/produto/produto.labels";
import { CONTATO_LOJA } from "@/lib/contatoLoja";
import { adicionarAoCarrinho } from "@/modules/carrinho/actions";
import { useImageCarousel } from "@/hooks/useImageCarousel";
import { formatarPreco } from "@/lib/formatarPreco";
import { Button } from "@/components/ui/Button/Button";

import styles from "./ProdutoDetalhe.module.css";

type ProdutoDetalheProps = {
  produto: ProdutoDetalhePublico;
};

const statusLabel: Partial<
  Record<ProdutoDetalhePublico["status"], string>
> = {
  RESERVADO: "Reservado",
  VENDIDO: "Vendido",
};

/** Mensagem pronta para o WhatsApp, já com a peça identificada. */
function linkWhatsapp(produto: ProdutoDetalhePublico) {
  const referencia = produto.referencia
    ? ` (ref. ${produto.referencia})`
    : "";

  const texto = `Olá! Tenho interesse na peça "${produto.nome}"${referencia}, que vi no site.`;

  return `${CONTATO_LOJA.whatsappHref}?text=${encodeURIComponent(texto)}`;
}

export function ProdutoDetalhe({
  produto,
}: ProdutoDetalheProps) {
  const router = useRouter();
  const pathname = usePathname();

  const precoFormatado =
    formatarPreco(produto.preco);

  const {
    imagemAtual,
    setImagemAtual,
    proximaImagem,
    imagemAnterior,
    touchHandlers,
  } = useImageCarousel(produto.imagens.length);

  const imagemPrincipal =
    produto.imagens[imagemAtual];

  const possuiVariasImagens =
    produto.imagens.length > 1;

  const [quantidade, setQuantidade] =
    useState(1);

  const [enviando, setEnviando] = useState<
    "carrinho" | "comprar" | null
  >(null);

  const [mensagem, setMensagem] = useState<{
    tipo: "erro" | "sucesso";
    texto: string;
  } | null>(null);

  const disponivel =
    produto.status === "DISPONIVEL" &&
    produto.estoque > 0;

  function diminuirQuantidade() {
    setQuantidade((atual) =>
      Math.max(1, atual - 1)
    );
  }

  function aumentarQuantidade() {
    setQuantidade((atual) =>
      Math.min(produto.estoque, atual + 1)
    );
  }

  async function handleAdicionar(
    modo: "carrinho" | "comprar"
  ) {
    setEnviando(modo);
    setMensagem(null);

    const resultado = await adicionarAoCarrinho(
      produto.id,
      quantidade
    );

    setEnviando(null);

    if (!resultado.ok) {
      setMensagem({
        tipo: "erro",
        texto: resultado.message,
      });
      return;
    }

    if (modo === "comprar") {
      router.push("/checkout");
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto: resultado.message,
    });

    router.refresh();
  }

  const precisaLogar =
    mensagem?.tipo === "erro" &&
    mensagem.texto
      .toLowerCase()
      .includes("logado");

  return (
    <div className={styles.wrapper}>
      <section className={styles.gallery}>
        <div
          className={styles.mainImageWrapper}
          {...touchHandlers}
        >
          {imagemPrincipal ? (
            <img
              className={styles.mainImage}
              src={imagemPrincipal.url}
              alt={produto.nome}
              style={{
                transform: `
      translate(${imagemPrincipal.offsetX}px, ${imagemPrincipal.offsetY}px)
      scale(${imagemPrincipal.zoom})
    `,
              }}
            />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>Foto em breve</span>
            </div>
          )}

          {possuiVariasImagens && (
            <>
              <button
                type="button"
                className={`${styles.arrow} ${styles.arrowLeft}`}
                onClick={imagemAnterior}
                aria-label="Imagem anterior"
              >
                ‹
              </button>

              <button
                type="button"
                className={`${styles.arrow} ${styles.arrowRight}`}
                onClick={proximaImagem}
                aria-label="Próxima imagem"
              >
                ›
              </button>
            </>
          )}
        </div>

        {possuiVariasImagens && (
          <div className={styles.thumbnails}>
            {produto.imagens.map(
              (imagem, index) => (
                <button
                  key={imagem.id}
                  type="button"
                  className={`${styles.thumbnail} ${
                    index === imagemAtual
                      ? styles.thumbnailActive
                      : ""
                  }`}
                  onClick={() =>
                    setImagemAtual(index)
                  }
                  aria-label={`Ver imagem ${index + 1}`}
                >
                  <img
                    src={imagem.url}
                    alt=""
                    style={{
                      transform: `
      translate(${imagem.offsetX}px, ${imagem.offsetY}px)
      scale(${imagem.zoom})
    `,
                    }}
                  />
                </button>
              )
            )}
          </div>
        )}
      </section>

      <section className={styles.info}>
        <span className={styles.categoria}>
          {produto.categoria.nome}
        </span>

        <h1 className={styles.nome}>
          {produto.nome}
        </h1>

        {statusLabel[produto.status] ? (
          <span className={styles.statusBadge}>
            {statusLabel[produto.status]}
          </span>
        ) : (
          disponivel && (
            <span className={styles.disponibilidade}>
              <span
                className={styles.pontoDisponivel}
                aria-hidden="true"
              />
              Disponível
              {produto.estoque === 1 &&
                " · Peça única"}
            </span>
          )
        )}

        <strong className={styles.preco}>
          {precoFormatado}
        </strong>

        {produto.descricao && (
          <div>
            <h2 className={styles.secaoTitulo}>
              Descrição
            </h2>

            <p className={styles.descricao}>
              {produto.descricao}
            </p>
          </div>
        )}

        <div>
          <h2 className={styles.secaoTitulo}>
            Detalhes
          </h2>

          <dl className={styles.detalhes}>
            {produto.marca && (
              <div>
                <dt>Marca</dt>
                <dd>{produto.marca}</dd>
              </div>
            )}

            {produto.cor && (
              <div>
                <dt>Cor</dt>
                <dd>{produto.cor}</dd>
              </div>
            )}

            {produto.tamanho && (
              <div>
                <dt>Tamanho</dt>
                <dd>{produto.tamanho}</dd>
              </div>
            )}

            {produto.referencia && (
              <div>
                <dt>Referência</dt>
                <dd>{produto.referencia}</dd>
              </div>
            )}

            {produto.condicao && (
              <div>
                <dt>Condição</dt>
                <dd>
                  {CONDICAO_LABEL[produto.condicao]}
                </dd>
              </div>
            )}

            {produto.composicao && (
              <div>
                <dt>Composição</dt>
                <dd>{produto.composicao}</dd>
              </div>
            )}
          </dl>
        </div>

        <div>
          <h2 className={styles.secaoTitulo}>
            Medidas
          </h2>

          <p className={styles.descricao}>
            {produto.medidas ||
              "Precisa das medidas da peça? Peça pelo WhatsApp que medimos para você."}
          </p>
        </div>

        {produto.avarias && (
          <div>
            <h2 className={styles.secaoTitulo}>
              Avarias e sinais de uso
            </h2>

            <p className={styles.descricao}>
              {produto.avarias}
            </p>
          </div>
        )}

        {disponivel && produto.estoque > 1 && (
          <div className={styles.quantidade}>
            <button
              type="button"
              onClick={diminuirQuantidade}
              disabled={quantidade <= 1}
              aria-label="Diminuir quantidade"
            >
              −
            </button>

            <span>{quantidade}</span>

            <button
              type="button"
              onClick={aumentarQuantidade}
              disabled={
                quantidade >= produto.estoque
              }
              aria-label="Aumentar quantidade"
            >
              +
            </button>
          </div>
        )}

        {mensagem && (
          <p
            className={
              mensagem.tipo === "erro"
                ? styles.error
                : styles.success
            }
          >
            {mensagem.texto}
            {precisaLogar && (
              <>
                {" "}
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
                >
                  Entrar
                </Link>
              </>
            )}
          </p>
        )}

        <div className={styles.acoes}>
          <Button
            type="button"
            variant="outline"
            disabled={!disponivel || enviando !== null}
            onClick={() => handleAdicionar("carrinho")}
          >
            {!disponivel
              ? "Indisponível"
              : enviando === "carrinho"
              ? "Adicionando..."
              : "Adicionar ao carrinho"}
          </Button>

          {disponivel && (
            <Button
              type="button"
              disabled={enviando !== null}
              onClick={() => handleAdicionar("comprar")}
            >
              {enviando === "comprar"
                ? "Processando..."
                : "Comprar agora"}
            </Button>
          )}
        </div>

        <a
          className={styles.whatsapp}
          href={linkWhatsapp(produto)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} strokeWidth={1.7} />
          Tirar dúvidas pelo WhatsApp
        </a>

        <div className={styles.entrega}>
          <Truck size={18} strokeWidth={1.6} />
          <p>
            Enviamos para todo o Brasil: o frete é
            calculado pelo CEP no carrinho. Quer ver
            a peça pessoalmente?{" "}
            <Link href="/contato">
              Agende uma visita
            </Link>
            . Veja também{" "}
            <Link href="/ajuda/trocas-e-devolucoes">
              trocas e devoluções
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
