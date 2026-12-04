# SEO e compartilhamento

## Uma página indexada, várias de campanha

- `/` (hook `principal`) é a **única** página indexável.
- `/h/<slug>` são variações de anúncio: `noindex, follow` e `canonical` para `/`, para não competirem
  entre si nem gerar conteúdo duplicado. `/h/principal` redireciona para `/` (`next.config.ts`).
- `sitemap.xml` lista só `/` e `/privacidade`; `robots.txt` bloqueia `/api/`.

## Metadata (`src/lib/seo.ts`)

`hookMetadata(hook)` gera `title`, `description`, `canonical`, Open Graph e Twitter Card a partir de
`hook.meta`. Escreva `meta.title` com ~60 caracteres (palavra-chave + marca) e `meta.description` com
~155 (o que é, preço, garantia).

## Dados estruturados (JSON-LD)

Na home: `Organization` (com logo), `WebSite`, `Service` com `Offer` (preço e moeda de `OFFER`) e
`FAQPage` (de `FAQ`). Valide em [Rich Results Test](https://search.google.com/test/rich-results).
O teste `seo.test.ts` garante que o preço do schema bate com o exibido.

## Imagens de compartilhamento

`pnpm og` gera `public/og/<slug>.jpg` (1200×630) para cada hook, com logo, título (o destaque vira
marca-texto), tagline, garantia e preço. A arte da direita vem de `design/raw/og-<slug>.png` ou da
imagem do topo do hook; sem nenhuma, a OG sai só com texto. O teste falha se algum hook ficar sem OG.

O mesmo script gera `favicon.ico`, `apple-icon.png` e os ícones do PWA a partir de `src/app/icon.svg`.

Conferir: cole a URL no [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) e
no WhatsApp (o WhatsApp guarda cache: para forçar, use `?v=2` no link).

## Verificações

`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `META_DOMAIN_VERIFICATION`: só o código do
`content` da meta tag. Vão no `<head>` pelo `layout.tsx`.

## URL do site

`SITE.url` (canonical, sitemap, OG) vem de `NEXT_PUBLIC_SITE_URL` ou `PRODUCTION_URL` em
`src/content/site.ts`. Em produção nunca aceita `localhost` (testado).
