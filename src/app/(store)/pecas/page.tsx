import type { Metadata } from "next";

import { Catalogo } from "@/components/store/Catalogo/Catalogo";
import { lerFiltrosCatalogo } from "@/modules/produto/catalogo/catalogo.filtros";
import { CatalogoService } from "@/modules/produto/catalogo/catalogo.service";

export const metadata: Metadata = {
  title: "Roupas e Acessórios Seminovos",
  description:
    "Acervo da Sfruttare Brechó: roupas femininas, bolsas, sapatos e acessórios novos e seminovos. Filtre por categoria, tamanho, preço e condição.",
};

type PecasPageProps = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default async function PecasPage({
  searchParams,
}: PecasPageProps) {
  const filtros = lerFiltrosCatalogo(
    await searchParams
  );

  const resultado =
    await new CatalogoService().listar(filtros);

  return (
    <main>
      <Catalogo
        filtros={filtros}
        resultado={resultado}
      />
    </main>
  );
}
