// Metadados e dados estruturados por hook. A pagina principal e a unica indexavel; as variacoes de
// campanha (/h/<slug>) apontam canonical para ela, para nao competirem entre si no Google.

import type { Metadata } from "next";

import { defaultHook, type Hook } from "@/content/hooks";
import { FAQ, OFFER, SITE } from "@/content/site";

/** Imagem de compartilhamento do hook. Gerada por scripts/og-images.mjs. */
export function ogImage(hook: Hook = defaultHook()) {
  const { before, highlight, after = "" } = hook.headline;
  return {
    url: `/og/${hook.slug}.jpg`,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: `${SITE.name}: ${before} ${highlight}${after}`,
  };
}

export function hookMetadata(hook: Hook, { isVariant }: { isVariant: boolean }): Metadata {
  return {
    title: hook.meta.title,
    description: hook.meta.description,
    alternates: { canonical: "/" },
    robots: isVariant ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: hook.meta.title,
      description: hook.meta.description,
      url: isVariant ? `/h/${hook.slug}` : "/",
      siteName: SITE.name,
      locale: SITE.locale,
      type: "website",
      images: [ogImage(hook)],
    },
    twitter: {
      card: "summary_large_image",
      title: hook.meta.title,
      description: hook.meta.description,
      images: [ogImage(hook)],
    },
  };
}

/** JSON-LD: organizacao, site, servico com preco e FAQ (ajuda o Google a entender o que e o produto). */
export function jsonLd(hook: Hook) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE.url}/#org`,
        name: SITE.name,
        url: SITE.url,
        slogan: SITE.tagline,
        logo: { "@type": "ImageObject", url: `${SITE.url}/icons/icon-512.png`, width: 512, height: 512 },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#site`,
        name: SITE.name,
        url: SITE.url,
        inLanguage: SITE.lang,
        publisher: { "@id": `${SITE.url}/#org` },
      },
      {
        "@type": "Service",
        name: OFFER.serviceName,
        serviceType: OFFER.serviceType,
        provider: { "@id": `${SITE.url}/#org` },
        areaServed: { "@type": "Country", name: "Brasil" },
        description: hook.meta.description,
        image: `${SITE.url}${ogImage(hook).url}`,
        offers: { "@type": "Offer", price: OFFER.priceValue, priceCurrency: OFFER.currency, url: SITE.url },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}
