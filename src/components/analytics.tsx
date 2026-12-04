// Himetrica (metricas do funil), Meta Pixel e Google Analytics. O pixel da Meta carrega logo apos a
// pagina (afterInteractive): quem clica no anuncio e sai rapido ainda conta como visita da campanha.

import Script from "next/script";

import { META_PIXEL_ID } from "@/lib/meta";
import { HIMETRICA_SCRIPT_ID } from "@/lib/track";

// Chave publica (vai no HTML de qualquer jeito); lida no servidor, sem precisar de NEXT_PUBLIC_.
const HIMETRICA_KEY = process.env.HIMETRICA_PUBLIC_KEY?.trim().replace(/[^\w-]/g, "");
const HIMETRICA_CDN = "https://cdn.himetrica.com";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.replace(/[^A-Z0-9-]/gi, "");

export function Analytics() {
  return (
    <>
      {HIMETRICA_KEY ? (
        <>
          {/* afterInteractive: precisa pegar a visita mesmo de quem sai rapido; Web Vitals e erros junto */}
          <Script id={HIMETRICA_SCRIPT_ID} src={`${HIMETRICA_CDN}/tracker.js`} data-api-key={HIMETRICA_KEY} strategy="afterInteractive" />
          <Script id="himetrica-vitals" src={`${HIMETRICA_CDN}/vitals.js`} data-api-key={HIMETRICA_KEY} strategy="lazyOnload" />
          <Script id="himetrica-errors" src={`${HIMETRICA_CDN}/errors.js`} data-api-key={HIMETRICA_KEY} strategy="lazyOnload" />
        </>
      ) : null}
      {META_PIXEL_ID ? (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} />
          </noscript>
        </>
      ) : null}
      {GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
          <Script id="gtag" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      ) : null}
    </>
  );
}
