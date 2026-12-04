// Botao principal da landing: abre uma conversa no WhatsApp com a mensagem pronta e o codigo do
// anuncio (utm_content) ou, sem ele, o hook da pagina. Assim a gente sabe de onde veio cada conversa.

import { WHATSAPP } from "@/content/site";

/** Marca os links que abrem o WhatsApp; o valor diz qual botao foi (topo, cabecalho, final, barra_fixa). */
export const WHATSAPP_CTA_ATTR = "data-whatsapp-cta";

/** id do botao do topo: quando ele sai da tela, aparece a barra fixa no celular. */
export const HERO_CTA_ID = "hero-cta";

const MAX_CODE = 60;

/** Codigo que vai na mensagem: utm_content do anuncio ou, sem ele, o hook da pagina. */
export function adCode(utmContent: string | undefined | null, hook: string): string {
  const clean = (v: string) => v.trim().replace(/[^\p{L}\p{N}_.-]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, MAX_CODE);
  return clean(utmContent ?? "") || clean(hook) || "site";
}

export function whatsappMessage(code: string, template: string = WHATSAPP.message): string {
  return template.replace("{code}", code);
}

/** Link wa.me. Sem numero configurado, abre o WhatsApp para a pessoa escolher o contato (so em dev). */
export function whatsappUrl(code: string, number: string = WHATSAPP.number): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage(code))}`;
}
