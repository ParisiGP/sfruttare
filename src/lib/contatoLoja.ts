/**
 * Fonte única dos dados públicos de contato e atendimento da loja.
 * Rodapé, página de Contato, seção do Instagram e páginas de ajuda leem
 * daqui — para trocar um telefone ou e-mail, basta mudar neste arquivo.
 */

const TELEFONE_DIGITOS = "5511915547676";

export const CONTATO_LOJA = {
  telefone: "(11) 91554-7676",
  telefoneHref: `tel:+${TELEFONE_DIGITOS}`,
  whatsappHref: `https://wa.me/${TELEFONE_DIGITOS}`,

  email: "contato@sfruttare.com.br",
  emailHref: "mailto:contato@sfruttare.com.br",

  instagram: "@sfruttare",
  instagramHref: "https://www.instagram.com/sfruttare/",

  // Atendimento presencial só com hora marcada ou em dias definidos pela
  // loja: por isso o site mostra só o bairro, não o endereço completo.
  bairro: "Jardim Japão",
  regiao: "Zona Norte de São Paulo",
} as const;
