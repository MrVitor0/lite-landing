// Topo da pagina: o que muda por hook (selo, titulo, subtitulo, imagem). E o LCP da pagina: a imagem
// vai com priority (eager + fetchpriority=high) e o resto e texto do HTML, sem esperar JS.

import { Cta, OfferBadge, Reassurance } from "@/components/landing/cta";
import { Picture } from "@/components/ui/picture";
import type { Hook } from "@/content/hooks";
import { IMAGE_ALTS } from "@/content/images";
import { CTA_LABEL } from "@/content/site";
import { HERO_CTA_ID } from "@/lib/whatsapp";

export function Hero({ hook }: { hook: Hook }) {
  const { headline } = hook;
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 pt-4 pb-10 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pt-10 md:pb-16">
        <div className="relative z-10">
          <p className="mb-4 inline-flex -rotate-1 items-center gap-2 rounded-full border-2 border-ink bg-brand px-3.5 py-1.5 text-sm font-semibold text-white shadow-[0_2px_0_0_var(--color-ink)]">
            {hook.eyebrow}
          </p>
          <h1 className="text-[2.6rem] leading-[1.02] font-bold sm:text-6xl md:text-[4.1rem]">
            {headline.before} <span className="marker">{headline.highlight}</span>
            {headline.after}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">{hook.sub}</p>
          <OfferBadge className="mt-5" />
          <div className="mt-5 flex flex-col gap-4">
            <Cta hook={hook.slug} origem="topo" className="w-full sm:w-auto sm:self-start" id={HERO_CTA_ID}>
              {CTA_LABEL}
            </Cta>
            <Reassurance />
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-[26rem] md:max-w-none">
          <div aria-hidden className="absolute inset-0 translate-x-2 translate-y-3 rotate-3 rounded-[2.5rem] bg-brand" />
          <div className="relative -rotate-1 overflow-hidden rounded-[2.5rem] border-2 border-ink bg-paper">
            <Picture
              name={hook.heroImage}
              alt={IMAGE_ALTS[hook.heroImage]}
              sizes="(min-width: 768px) 46vw, (min-width: 640px) 26rem, 20rem"
              priority
              className="block w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
