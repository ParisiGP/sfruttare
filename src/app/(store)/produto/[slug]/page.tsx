import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProdutoService } from "@/modules/produto/produto.service";
import { CatalogoService } from "@/modules/produto/catalogo/catalogo.service";
import { ProdutoDetalhe } from "@/components/store/ProdutoDetalhe/ProdutoDetalhe";
import { ProdutosRelacionados } from "@/components/store/ProdutosRelacionados/ProdutosRelacionados";

/**
 * Uma leitura por requisição (metadados e página usam a mesma). Antes,
 * devolve à loja peças com reserva de pagamento vencida.
 */
const obterProduto = cache(async (slug: string) => {
  await new CatalogoService().liberarReservasVencidas();

  return new ProdutoService().obterDetalhePublico(slug);
});

type ProdutoPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProdutoPageProps): Promise<Metadata> {
  const { slug } = await params;

  const produto = await obterProduto(slug);

  if (!produto) {
    return {
      title: "Peça não encontrada",
    };
  }

  return {
    title: produto.nome,
    description: (
      produto.descricao ||
      `${produto.nome} na Sfruttare Brechó.`
    ).slice(0, 160),
  };
}

export default async function ProdutoPage({
  params,
}: ProdutoPageProps) {
  const { slug } = await params;

  const produto = await obterProduto(slug);

  if (!produto) {
    notFound();
  }

  const relacionados =
    await new CatalogoService().listarRelacionados(
      produto.id,
      produto.categoria.id
    );

  return (
    <main>
      <ProdutoDetalhe produto={produto} />
      <ProdutosRelacionados produtos={relacionados} />
    </main>
  );
}
