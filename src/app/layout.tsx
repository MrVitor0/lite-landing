import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { Analytics } from "@/components/analytics";
import { SITE } from "@/content/site";

import "./globals.css";

// Fonte da marca so nos titulos; o corpo usa a fonte do sistema (zero download).
// Uma fonte variavel, so o subset latin: um unico arquivo woff2, hospedado junto com o site.
// Trocar a fonte: mude o import (qualquer fonte do Google Fonts) e mantenha a variable.
const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-display-family",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: { default: SITE.name, template: `%s` },
  // Codigos de verificacao do Search Console e do Bing (opcionais, lidos no build).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: {
      ...(process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {}),
      // Verificacao do dominio no Gerenciador de Negocios da Meta (obrigatoria para otimizar eventos)
      ...(process.env.META_DOMAIN_VERIFICATION ? { "facebook-domain-verification": process.env.META_DOMAIN_VERIFICATION } : {}),
    },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.lang} className={display.variable}>
      <body className="min-h-dvh">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
