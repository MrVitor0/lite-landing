// Logo em SVG inline (leve e nitido em qualquer tela, zero requisicao). Troque <LogoMark> pelo SVG da
// marca do projeto e mantenha src/app/icon.svg igual (ele gera favicon, icones e o logo das imagens OG).

import { SITE } from "@/content/site";

export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <rect width="64" height="64" rx="16" className="fill-brand" />
      <path
        d="M36 8 16 36h14l-4 20 22-30H34l2-18Z"
        className="fill-accent stroke-ink"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark className="h-[1.6em] w-[1.6em] shrink-0" />
      <span className={`font-display text-[1.25em] leading-none font-bold tracking-tight ${tone === "dark" ? "text-ink" : "text-white"}`}>
        {SITE.name}
      </span>
    </span>
  );
}
