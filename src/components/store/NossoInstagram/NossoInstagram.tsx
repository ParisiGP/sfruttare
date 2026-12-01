import { Camera } from "lucide-react";

import { Ornamento } from "@/components/store/Ornamento/Ornamento";
import { LinkButton } from "@/components/ui/LinkButton/LinkButton";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

import styles from "./NossoInstagram.module.css";

/**
 * Chamada para o Instagram. Os quadrados de foto provisórios saíram:
 * quando houver fotos reais, a grade volta a ser montada aqui.
 */
export function NossoInstagram() {
  return (
    <section className={styles.instagram}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          No nosso Instagram
        </h2>

        <Ornamento
          className={styles.divider}
          width={70}
          height={18}
        />

        <p className={styles.texto}>
          Novidades do acervo, peças recém-chegadas
          e os dias de atendimento presencial.
        </p>
      </div>

      <LinkButton
        href={CONTATO_LOJA.instagramHref}
        externo
      >
        <Camera size={18} strokeWidth={1.6} />
        Seguir {CONTATO_LOJA.instagram}
      </LinkButton>
    </section>
  );
}
