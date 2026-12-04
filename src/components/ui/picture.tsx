// <picture> com AVIF + WebP pre-gerados por scripts/optimize-images.sh (sem otimizador em runtime).
// Os arquivos seguem o padrao public/img/<name>-<largura>.{avif,webp}.

import { IMAGE_WIDTHS, type ImageName } from "@/content/images";

type Props = {
  name: ImageName;
  alt: string;
  /** Atributo sizes do HTML: quanto a imagem ocupa na tela em cada largura. */
  sizes: string;
  /** Proporcao altura/largura da imagem-fonte (as geradas sao quadradas). */
  ratio?: number;
  priority?: boolean;
  className?: string;
};

export function Picture({ name, alt, sizes, ratio = 1, priority = false, className }: Props) {
  const widths = IMAGE_WIDTHS[name];
  const srcSet = (ext: string) => widths.map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(", ");
  const largest = widths[widths.length - 1];
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`/img/${name}-${largest}.webp`}
        alt={alt}
        width={largest}
        height={Math.round(largest * ratio)}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        className={className}
      />
    </picture>
  );
}
