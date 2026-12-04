// Secoes fixas da landing (Server Components: zero JS no navegador). Os textos vem de
// src/content/site.ts. Para tirar uma secao, remova-a de landing-page.tsx; para criar, siga o padrao:
// <section> com id (ancora do menu), SectionTitle e conteudo vindo de src/content.

import { Cta, OfferBadge, Reassurance } from "@/components/landing/cta";
import { Icon } from "@/components/landing/icons";
import { BENEFITS, CTA_LABEL, DEMO_CHAT, FAQ, STEPS, TICKER, WHATSAPP } from "@/content/site";

function SectionTitle({ kicker, children, light = false }: { kicker: string; children: React.ReactNode; light?: boolean }) {
  return (
    <div className="mb-8 md:mb-12">
      <p className={`mb-2 font-display text-sm font-semibold tracking-widest uppercase ${light ? "text-accent" : "text-brand"}`}>
        {kicker}
      </p>
      <h2 className={`text-3xl leading-tight font-bold md:text-5xl ${light ? "text-white" : ""}`}>{children}</h2>
    </div>
  );
}

/* ---------------------------------------------------------------- Faixa animada (so CSS) */
export function Ticker() {
  const row = (items: readonly string[], reverse: boolean) => (
    <div className="flex overflow-hidden" aria-hidden>
      <ul className={`flex shrink-0 gap-3 pr-3 ${reverse ? "animate-marquee-rev" : "animate-marquee"} motion-reduce:animate-none`}>
        {/* 4 copias: a animacao anda 50% (2 copias) e a faixa cobre ate telas de ~2500px sem buraco */}
        {[...items, ...items, ...items, ...items].map((g, i) => (
          <li
            key={i}
            className={`rounded-full border-2 px-4 py-1.5 font-display text-lg font-semibold whitespace-nowrap ${
              i % 3 === 0 ? "border-accent bg-accent text-ink" : "border-white/30 text-white"
            }`}
          >
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
  const half = Math.ceil(TICKER.length / 2);
  return (
    <section aria-label="Destaques" className="-rotate-1 border-y-2 border-ink bg-brand py-4">
      <p className="sr-only">{TICKER.join(", ")}.</p>
      <div className="flex flex-col gap-3">
        {row(TICKER.slice(0, half), false)}
        {row(TICKER.slice(half), true)}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Como funciona (passos + conversa) */
export function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <SectionTitle kicker="Como funciona">Simples como mandar uma mensagem.</SectionTitle>
      <div className="grid items-start gap-10 md:grid-cols-2">
        <ol className="flex flex-col gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-accent font-display text-xl font-bold shadow-[0_3px_0_0_var(--color-ink)]">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-1 leading-relaxed text-ink-soft">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <ChatDemo />
      </div>
    </section>
  );
}

function ChatDemo() {
  return (
    <figure className="sticker mx-auto w-full max-w-sm overflow-hidden rounded-[1.75rem] bg-[#efe7dc] md:rotate-1">
      <div className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
        <span className="grid size-9 place-items-center rounded-full bg-brand font-display font-bold">{WHATSAPP.chatName[0]}</span>
        <div className="leading-tight">
          <p className="font-display font-semibold">{WHATSAPP.chatName}</p>
          <p className="text-xs text-white/60">online</p>
        </div>
      </div>
      <div className="flex flex-col gap-2 px-3 py-4 text-[0.95rem]">
        {DEMO_CHAT.map((m, i) => (
          <p
            key={i}
            className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-sm ${
              m.from === "cliente" ? "self-end rounded-tr-sm bg-accent-soft" : "self-start rounded-tl-sm bg-white"
            }`}
          >
            {m.text}
          </p>
        ))}
      </div>
      <figcaption className="bg-white/60 px-4 py-2 text-center text-xs text-ink-soft">Exemplo de conversa</figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- Beneficios */
export function Benefits() {
  return (
    <section className="bg-ink py-16 text-white md:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionTitle kicker="Por que a gente" light>
          Tudo o que você precisa, sem complicação.
        </SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <li key={b.title} className="flex gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-ink">
                <Icon name={b.icon} />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{b.title}</h3>
                <p className="mt-1 text-white/70">{b.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Perguntas (details/summary: zero JS) */
export function Faq() {
  return (
    <section id="duvidas" className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <SectionTitle kicker="Dúvidas">Perguntas que todo mundo faz.</SectionTitle>
      <div className="flex flex-col gap-3">
        {FAQ.map((f) => (
          <details key={f.q} className="group sticker rounded-2xl px-5 py-4 open:bg-brand-soft/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent transition-transform group-open:rotate-45" aria-hidden>
                <svg viewBox="0 0 20 20" className="size-4">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                </svg>
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Chamada final */
export function FinalCta({ hook }: { hook: string }) {
  return (
    <section className="px-4 pb-16 md:pb-24">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.25rem] border-2 border-ink bg-brand px-6 py-14 text-center text-white shadow-[0_6px_0_0_var(--color-ink)] md:py-20">
        <h2 className="relative text-4xl leading-tight font-bold md:text-6xl">
          Bora começar <span className="text-accent">agora?</span>
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/85">
          Chama a gente no WhatsApp: a mensagem já vai pronta. Você conta o que precisa e a gente resolve.
        </p>
        <OfferBadge tone="dark" className="relative mt-6" />
        <Cta hook={hook} origem="final" className="relative mt-8">
          {CTA_LABEL}
        </Cta>
        <Reassurance className="relative mt-5 justify-center [&_li]:text-white/80 [&_svg]:text-accent" />
      </div>
    </section>
  );
}
