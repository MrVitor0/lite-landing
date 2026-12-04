// Cabecalho e rodape.

import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { CTA_SHORT, SITE } from "@/content/site";
import { adCode, WHATSAPP_CTA_ATTR, whatsappUrl } from "@/lib/whatsapp";

export function Header({ hook }: { hook: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label={`${SITE.name}, página inicial`} className="text-base">
          <Logo />
        </Link>
        <nav className="flex items-center gap-5">
          <a href="#como-funciona" className="hidden text-sm font-semibold text-ink-soft hover:text-ink md:inline">
            Como funciona
          </a>
          <a href="#duvidas" className="hidden text-sm font-semibold text-ink-soft hover:text-ink md:inline">
            Dúvidas
          </a>
          <a
            href={whatsappUrl(adCode(null, hook))}
            target="_blank"
            rel="noopener"
            {...{ [WHATSAPP_CTA_ATTR]: "cabecalho" }}
            className="rounded-full border-2 border-ink bg-ink px-4 py-2 font-display text-sm font-semibold text-white transition-colors hover:bg-brand"
          >
            {CTA_SHORT}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t-2 border-ink/10 px-5 pt-10 pb-28 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <Logo className="text-base" />
          <p className="mt-2 text-sm text-ink-soft">{SITE.tagline}</p>
        </div>
        <nav className="flex gap-5 text-sm text-ink-soft">
          <Link href="/privacidade" className="hover:text-ink">
            Privacidade
          </Link>
          <span>© {SITE.name}</span>
        </nav>
      </div>
    </footer>
  );
}
