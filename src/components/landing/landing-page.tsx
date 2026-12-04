// A landing inteira, montada a partir de um hook. Todas as variacoes usam este mesmo layout.
// Ordem das secoes = ordem do argumento de venda: promessa -> como funciona -> beneficios -> objecoes -> CTA.

import { Footer, Header } from "@/components/landing/chrome";
import { Hero } from "@/components/landing/hero";
import { Benefits, Faq, FinalCta, HowItWorks, Ticker } from "@/components/landing/sections";
import { WhatsappHost } from "@/components/landing/whatsapp-host";
import type { Hook } from "@/content/hooks";
import { CTA_LABEL } from "@/content/site";

export function LandingPage({ hook }: { hook: Hook }) {
  return (
    <>
      <Header hook={hook.slug} />
      <main>
        <Hero hook={hook} />
        <Ticker />
        <HowItWorks />
        <Benefits />
        <Faq />
        <FinalCta hook={hook.slug} />
      </main>
      <Footer />
      <WhatsappHost hook={hook.slug} label={CTA_LABEL} />
    </>
  );
}
