import type { Hook } from "@/content/hooks";
import { jsonLd } from "@/lib/seo";

export function JsonLd({ hook }: { hook: Hook }) {
  return (
    <script
      type="application/ld+json"
      // conteudo vem do nosso proprio arquivo de textos; escapamos "<" por garantia
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(hook)).replace(/</g, "\\u003c") }}
    />
  );
}
