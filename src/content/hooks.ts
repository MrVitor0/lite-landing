// Hooks: as variacoes da landing para cada angulo de criativo (anuncio, carrossel, video).
// A pagina e uma so; o hook troca apenas o selo, o titulo, o subtitulo e a imagem do topo.
// Cada hook vira a URL /h/<slug>; sem utm_content na URL, o slug vai na mensagem do WhatsApp, para
// saber qual criativo trouxe a conversa.
//
// Regra de ouro (message match): o titulo repete a promessa do anuncio que trouxe a pessoa.
// Para criar um hook novo: copie um item, mude o slug e os textos, rode `pnpm og`. So isso.

import type { ImageName } from "@/content/images";

export type Hook = {
  slug: string;
  /** Selo pequeno acima do titulo. */
  eyebrow: string;
  /** Titulo: o trecho `highlight` ganha o destaque visual (marca-texto). */
  headline: { before: string; highlight: string; after?: string };
  sub: string;
  heroImage: ImageName;
  /** Titulo e descricao para Google/compartilhamento. */
  meta: { title: string; description: string };
};

/** O hook da home (/). /h/principal redireciona para / (next.config.ts). */
export const DEFAULT_HOOK_SLUG = "principal";

export const HOOKS: readonly Hook[] = [
  {
    slug: DEFAULT_HOOK_SLUG,
    eyebrow: "Para pequenos negócios",
    headline: { before: "A promessa principal do seu produto,", highlight: "em uma frase", after: "." },
    sub: "Explique em duas linhas o que a pessoa recebe, pra quem é e por que é fácil. Termine tirando o risco: garantia, teste ou pagamento depois.",
    heroImage: "hero",
    meta: {
      title: "Produto X para pequenos negócios | Minha Marca",
      description: "Descrição de até ~155 caracteres com a palavra-chave principal, o preço e a garantia.",
    },
  },
  {
    slug: "sem-risco",
    eyebrow: "Sem risco: você só paga se gostar",
    headline: { before: "Não pague", highlight: "antes de aprovar", after: "." },
    sub: "Variação de exemplo focada em garantia. Use o mesmo texto do anúncio que leva pra cá.",
    heroImage: "hero",
    meta: {
      title: "Só pague se aprovar | Minha Marca",
      description: "A gente faz, você aprova e só então paga. Sem risco nenhum.",
    },
  },
];

export const HOOK_SLUGS: ReadonlySet<string> = new Set(HOOKS.map((h) => h.slug));

export function getHook(slug: string): Hook | undefined {
  return HOOKS.find((h) => h.slug === slug);
}

export function defaultHook(): Hook {
  return getHook(DEFAULT_HOOK_SLUG)!;
}
