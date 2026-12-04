// Politica de privacidade (exigida por Meta/Google Ads).
// Texto-base: revise com o juridico antes de publicar.

import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { SITE } from "@/content/site";
import { ogImage } from "@/lib/seo";

export const ensureStatic = "navigation";

const title = `Privacidade | ${SITE.name}`;
const description = `Como a ${SITE.name} usa os dados de quem visita o site e fala com a gente no WhatsApp.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacidade" },
  openGraph: {
    title,
    description,
    url: "/privacidade",
    siteName: SITE.name,
    locale: SITE.locale,
    type: "website",
    images: [ogImage()],
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage()] },
};

// Texto-base. Revise com o juridico do projeto e mantenha em sincronia com as integracoes ligadas.
const SECTIONS = [
  {
    h: "O que a gente coleta",
    p: "O site não tem formulário. Quando você clica no botão do WhatsApp, registramos só o clique: data e hora, de qual anúncio ou link você veio e o tipo de aparelho (celular ou computador). Nada de nome ou telefone. A conversa continua no WhatsApp, onde você decide o que contar.",
  },
  {
    h: "Métricas do site",
    p: "Usamos ferramentas de métricas (Himetrica e, quando ativos, Pixel da Meta e Google Analytics) para medir visitas e cliques no botão do WhatsApp. A Meta recebe o aviso do clique, com o anúncio de origem, o endereço IP e o navegador, sem nenhum dado de contato.",
  },
  {
    h: "Pra que a gente usa",
    p: "As métricas servem pra saber quais anúncios funcionam. O que você conta no WhatsApp serve só pra te atender. Não vendemos nem repassamos os seus dados.",
  },
  {
    h: "Por quanto tempo",
    p: "Enquanto fizer sentido para o atendimento. Você pode pedir para apagar os seus dados a qualquer momento, é só mandar uma mensagem pra gente no WhatsApp.",
  },
  {
    h: "Seus direitos (LGPD)",
    p: "Você pode pedir acesso, correção ou exclusão dos seus dados, e deixar de receber mensagens quando quiser.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/" aria-label="Voltar para a página inicial">
        <Logo />
      </Link>
      <h1 className="mt-10 text-4xl font-bold">Privacidade</h1>
      <p className="mt-3 text-lg text-ink-soft">Simples e direto: o que a gente faz com os seus dados.</p>
      <div className="mt-8 flex flex-col gap-7">
        {SECTIONS.map((s) => (
          <section key={s.h}>
            <h2 className="text-2xl font-semibold">{s.h}</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{s.p}</p>
          </section>
        ))}
      </div>
      <Link href="/" className="btn-cta mt-12">
        Voltar pro site
      </Link>
    </main>
  );
}
