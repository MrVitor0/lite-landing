import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor Node enxuto para Docker/VPS (na Vercel nao faz diferenca).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // CSS (Tailwind, ~8 KB gzip) vai embutido no HTML: o visitante do anuncio e quase sempre novo e
    // em rede movel; tirar a requisicao que bloqueia a renderizacao vale mais que o cache do CSS.
    inlineCss: true,
  },
  // O hook padrao ja e a home; evita a mesma pagina em dois enderecos.
  async redirects() {
    return [{ source: "/h/principal", destination: "/", permanent: true }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
