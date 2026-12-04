"use client";

// Peca pequena que vai na pagina: cuida do clique nos botoes do WhatsApp e mostra a barra fixa de CTA
// no celular quando o botao do topo sai da tela.
//
// No clique: Contact + WhatsappClick no pixel, registro do clique no servidor (que manda o mesmo Contact
// pela Conversions API e conta os cliques para o aviso no grupo) e so entao abre o WhatsApp.
// Celular: mesma aba (abre o app), esperando o registro sair ou no maximo 400 ms.
// Computador: nova aba na hora (a landing continua aberta, entao nada se perde).

import { useEffect, useState } from "react";

import { captureAttribution, type Attribution } from "@/lib/attribution";
import { newEventId } from "@/lib/meta";
import { trackWhatsappClick } from "@/lib/track";
import { adCode, HERO_CTA_ID, WHATSAPP_CTA_ATTR, whatsappUrl } from "@/lib/whatsapp";

const MAX_WAIT_MS = 400;

function isMobile(): boolean {
  const ua = navigator.userAgent;
  // iPadOS se apresenta como Mac; o toque denuncia.
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** Registra o clique no servidor; resolve quando a resposta chega (ou falha). Nunca lanca. */
function reportClick(body: Record<string, unknown>): Promise<void> {
  try {
    return fetch("/api/clicks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true, // continua mesmo se a pagina sair
    }).then(
      () => undefined,
      () => undefined,
    );
  } catch {
    return Promise.resolve();
  }
}

export function WhatsappHost({ hook, label }: { hook: string; label: string }) {
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    let attribution: Attribution = captureAttribution();
    let leaving = false;

    // Os links ja saem do servidor com o codigo do hook; aqui ganham o utm_content do anuncio.
    const syncLinks = () => {
      const url = whatsappUrl(adCode(attribution.utm_content, hook));
      document.querySelectorAll<HTMLAnchorElement>(`a[${WHATSAPP_CTA_ATTR}]`).forEach((a) => (a.href = url));
    };
    syncLinks();

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.(`a[${WHATSAPP_CTA_ATTR}]`) as HTMLAnchorElement | null;
      if (!link) return;
      attribution = captureAttribution();
      const code = adCode(attribution.utm_content, hook);
      const url = whatsappUrl(code);
      link.href = url;

      const eventId = newEventId();
      const origem = link.getAttribute(WHATSAPP_CTA_ATTR) || "botao";
      trackWhatsappClick({ hook, code, origem, eventId });
      const sent = reportClick({
        hook,
        eventId,
        origem,
        utm_source: attribution.utm_source,
        utm_campaign: attribution.utm_campaign,
        utm_content: attribution.utm_content,
        fbclid: attribution.fbclid,
      });

      // Ctrl/Cmd/botao do meio ou computador: o navegador abre a nova aba sozinho (target=_blank).
      const modified = e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
      if (modified || !isMobile()) return;

      e.preventDefault();
      if (leaving) return; // toque duplo
      leaving = true;
      const go = () => {
        location.href = url;
        window.setTimeout(() => (leaving = false), 1500);
      };
      Promise.race([sent, new Promise((r) => window.setTimeout(r, MAX_WAIT_MS))]).then(go, go);
    };
    document.addEventListener("click", onClick);

    const hero = document.getElementById(HERO_CTA_ID);
    const io = hero
      ? new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0))
      : null;
    if (hero && io) io.observe(hero);

    return () => {
      document.removeEventListener("click", onClick);
      io?.disconnect();
    };
  }, [hook]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden ${
        showBar ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!showBar}
    >
      <a
        href={whatsappUrl(adCode(null, hook))}
        target="_blank"
        rel="noopener"
        {...{ [WHATSAPP_CTA_ATTR]: "barra_fixa" }}
        className="btn-cta w-full"
        tabIndex={showBar ? 0 : -1}
      >
        {label}
      </a>
    </div>
  );
}
