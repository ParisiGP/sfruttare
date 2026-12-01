import Link from "next/link";

import type { ProdutoVitrineResumo } from "@/modules/produto/produto.types";
import { ProdutoVitrineCard } from "@/components/store/ProdutoVitrineCard/ProdutoVitrineCard";
import { Ornamento } from "@/components/store/Ornamento/Ornamento";

import styles from "./ProdutosRelacionados.module.css";

type ProdutosRelacionadosProps = {
  produtos: ProdutoVitrineResumo[];
};

/** "Você também pode gostar" no fim da página da peça. */
export function ProdutosRelacionados({
  produtos,
}: ProdutosRelacionadosProps) {
  if (produtos.length === 0) {
    return null;
  }

  return (
    <section className={styles.relacionados}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          Você também pode gostar
        </h2>
        <Ornamento
          className={styles.divider}
          width={70}
          height={18}
        />
      </div>

      <div className={styles.grid}>
        {produtos.map((produto) => (
          <ProdutoVitrineCard
            key={produto.id}
            produto={produto}
          />
        ))}
      </div>

      <Link href="/pecas" className={styles.verTodas}>
        Ver todas as peças
      </Link>
    </section>
  );
}
