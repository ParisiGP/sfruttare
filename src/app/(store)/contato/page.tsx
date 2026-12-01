import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, Camera, MapPin } from "lucide-react";

import { PaginaInstitucional } from "@/components/store/PaginaInstitucional/PaginaInstitucional";
import { CONTATO_LOJA } from "@/lib/contatoLoja";

import styles from "./contato.module.css";

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Fale com a Sfruttare Brechó pelo WhatsApp, e-mail ou Instagram. Atendimento presencial no Jardim Japão, Zona Norte de São Paulo, com hora marcada.",
};

export default function ContatoPage() {
  return (
    <PaginaInstitucional titulo="Contato">
      <p>
        Ficou com alguma dúvida, quer saber mais
        sobre uma peça ou agendar uma visita? Fale
        com a gente por qualquer um dos canais
        abaixo. Se a dúvida for sobre uma peça,
        informe a referência que aparece na página
        dela.
      </p>

      <ul className={styles.canais}>
        <li>
          <Phone size={16} strokeWidth={1.6} />
          <a
            href={CONTATO_LOJA.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {CONTATO_LOJA.telefone} (WhatsApp)
          </a>
        </li>

        <li>
          <Mail size={16} strokeWidth={1.6} />
          <a href={CONTATO_LOJA.emailHref}>
            {CONTATO_LOJA.email}
          </a>
        </li>

        <li>
          <Camera size={16} strokeWidth={1.6} />
          <a
            href={CONTATO_LOJA.instagramHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {CONTATO_LOJA.instagram}
          </a>
        </li>
      </ul>

      <h2>Atendimento presencial</h2>
      <p className={styles.local}>
        <MapPin size={16} strokeWidth={1.6} />
        <span>
          {CONTATO_LOJA.bairro},{" "}
          {CONTATO_LOJA.regiao}
        </span>
      </p>
      <p>
        Não temos loja aberta em horário fixo. O
        atendimento presencial acontece com hora
        marcada ou nos dias de atendimento que
        divulgamos. Para agendar sua visita, chame
        a gente no WhatsApp: o endereço completo é
        enviado na confirmação do horário.
      </p>

      <h2>Compras pelo site</h2>
      <p>
        Pelo site, enviamos para todo o Brasil. O
        frete e o prazo de entrega são calculados
        pelo seu CEP no carrinho e no checkout.
        Veja também as{" "}
        <Link href="/ajuda/perguntas-frequentes">
          perguntas frequentes
        </Link>{" "}
        e a nossa política de{" "}
        <Link href="/ajuda/trocas-e-devolucoes">
          trocas e devoluções
        </Link>
        .
      </p>
    </PaginaInstitucional>
  );
}
