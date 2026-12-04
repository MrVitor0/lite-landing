import type { MetadataRoute } from "next";

import { SITE } from "@/content/site";

// So paginas indexaveis. As variacoes /h/<slug> sao de campanha (noindex, canonical para /).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
