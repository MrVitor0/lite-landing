// Larguras geradas para cada imagem. Mantenha em sincronia com IMAGES em scripts/optimize-images.sh.
// Fonte em alta (PNG) em design/raw/<nome>.png; saida em public/img/<nome>-<largura>.{avif,webp}.

export const IMAGE_WIDTHS = {
  hero: [360, 480, 640, 800],
} as const satisfies Record<string, readonly number[]>;

export type ImageName = keyof typeof IMAGE_WIDTHS;

/** Texto alternativo: descreva a imagem para quem nao ve (acessibilidade e SEO). */
export const IMAGE_ALTS: Record<ImageName, string> = {
  hero: "Ilustração de exemplo: troque pela imagem do seu produto",
};
