// Botao que abre o WhatsApp. E um link comum no HTML (funciona sem JS, com o codigo do hook); o
// WhatsappHost troca pelo codigo do anuncio (utm_content), registra o clique e decide a aba.

import { OFFER, REASSURANCE } from "@/content/site";
import { adCode, WHATSAPP_CTA_ATTR, whatsappUrl } from "@/lib/whatsapp";

export function WhatsappIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.4.4 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

type CtaProps = {
  children: React.ReactNode;
  /** Slug do hook: codigo da mensagem quando a pessoa nao veio de anuncio. */
  hook: string;
  /** Qual botao foi clicado (vai para as metricas): topo, final... */
  origem: string;
  className?: string;
  id?: string;
};

export function Cta({ children, hook, origem, className = "", id }: CtaProps) {
  return (
    <a
      href={whatsappUrl(adCode(null, hook))}
      target="_blank"
      rel="noopener"
      {...{ [WHATSAPP_CTA_ATTR]: origem }}
      id={id}
      className={`btn-cta ${className}`}
    >
      <WhatsappIcon />
      {children}
    </a>
  );
}

export function Reassurance({ className = "" }: { className?: string }) {
  const items = REASSURANCE;
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-medium text-ink-soft ${className}`}>
      {items.map((t) => (
        <li key={t} className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 20 20" className="size-4 text-accent-deep" aria-hidden>
            <path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Selo de oferta: preco + garantia (o que os anuncios prometem). */
export function OfferBadge({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <p
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border-2 border-dashed px-4 py-2.5 ${
        tone === "light" ? "border-ink/30 bg-white/70" : "border-white/40 bg-white/10 text-white"
      } ${className}`}
    >
      <span className="font-display text-2xl leading-none font-bold">{OFFER.price}</span>
      <span className={`text-sm font-semibold ${tone === "light" ? "text-brand" : "text-accent"}`}>{OFFER.guarantee}</span>
    </p>
  );
}
