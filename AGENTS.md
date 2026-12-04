<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md: Lite Landing

Guia para agentes de IA (Claude Code, Codex, Cursor...) e para pessoas trabalhando neste repositório.
Leia inteiro antes da primeira alteração.

## O que é este projeto

Uma landing page de vendas **estática, leve e medida**. O único objetivo da página é levar o visitante
do anúncio até uma conversa no WhatsApp, com a mensagem pronta e o código do anúncio de origem.
Tudo o que não ajuda nisso (ou que pesa para isso) fica de fora.

Fluxo: **anúncio → `/h/<hook>?utm_content=...` → botão → `wa.me` com "(cód: <utm_content>)"**.
Em paralelo: pixel da Meta (`Contact`) + `POST /api/clicks` → Conversions API, Firestore, aviso no grupo.

## Regras inegociáveis

1. **Performance é requisito, não detalhe.** Não adicione dependência que rode no navegador sem
   justificar em bytes (gzip) e sem medir. Prefira SVG inline, CSS e HTML a bibliotecas.
   Orçamento e como medir: [docs/02-performance.md](docs/02-performance.md).
2. **Server Components por padrão.** `"use client"` só quando houver interação real. Hoje existe um
   único componente cliente próprio: `src/components/landing/whatsapp-host.tsx`. Não exporte constantes
   de arquivos `"use client"` para Server Components (viram referência de cliente, não valor):
   constantes compartilhadas ficam em `src/lib/`.
3. **O botão nunca depende de JS nem do servidor.** O `href` do `wa.me` sai pronto no HTML.
   O JS só melhora (troca pelo `utm_content`, registra o clique). Métricas nunca podem impedir a pessoa
   de chegar no WhatsApp: todo código de tracking é envolto em try/catch.
4. **Conteúdo fica em `src/content/`.** Componentes só desenham. Nenhum texto de venda hardcoded em
   componente.
5. **Nada de dado inventado.** Sem depoimentos, números de clientes ou avaliações falsas. Se não existe,
   não entra (é também regra das políticas de anúncio da Meta/Google).
6. **Segredos.** Nunca leia nem imprima `.env*` reais; use `.env.example` como referência. Variáveis
   `NEXT_PUBLIC_*` vão para o navegador: nunca ponha token nelas. `META_CAPI_TOKEN`, `WHATSMIAU_API_KEY`,
   `FIREBASE_PRIVATE_KEY`, `CRON_SECRET` são só do servidor.
7. **Produção.** Não rode nada contra serviços reais (WhatsMiau, Meta, Firestore de produção) sem a
   pessoa pedir. `pnpm notify:test` manda mensagem de verdade.
8. **Antes de commitar:** `pnpm check` (lint + tipos + testes) precisa passar. Mudou hook? Rode `pnpm og`.

## Mapa do código

```
src/
  app/
    layout.tsx              fonte (next/font), metadata global, <Analytics/>
    page.tsx                home = hook padrão + JSON-LD
    h/[hook]/page.tsx       variações por criativo (estáticas, noindex, canonical → /)
    privacidade/page.tsx    política (LGPD), alinhada com as integrações
    api/clicks/route.ts     POST do clique → after(): Firestore + aviso + Conversions API
    api/cron/resumo-diario/ GET do cron da Vercel (Authorization: Bearer CRON_SECRET)
    globals.css             tokens da marca (@theme) e classes .btn-cta .marker .sticker .paper
    icon.svg                ícone-fonte (favicon, PWA, OG)
    manifest.ts robots.ts sitemap.ts
  content/
    site.ts                 SITE, OFFER, WHATSAPP, CTA, textos das seções, FAQ   ← comece aqui
    hooks.ts                variações da landing (slug, título, subtítulo, imagem, meta)
    images.ts               larguras e alt das imagens
  components/
    landing/                hero, sections, cta, chrome (header/footer), icons, whatsapp-host (cliente)
    ui/picture.tsx          <picture> AVIF + WebP com srcset
    brand/logo.tsx          logo em SVG inline
    analytics.tsx           Himetrica, Meta Pixel, GA (todos opcionais por env)
    json-ld.tsx
  lib/
    whatsapp.ts             número, mensagem, adCode (utm_content || hook), atributos do CTA
    attribution.ts          UTMs/fbclid → sessionStorage na 1ª visita
    track.ts                fila do Himetrica, trackWhatsappClick (Contact + WhatsappClick), track()
    meta.ts                 pixel id, event id (dedup)
    seo.ts                  metadata por hook, OG, JSON-LD
  server/                   só servidor ("server-only")
    config.ts               lê e valida o ambiente (uma vez)
    container.ts            monta as dependências (composição fica aqui, não nas rotas)
    clicks/                 click.ts (puro), store.ts (Firestore/memória), service.ts (caso de uso)
    meta/capi.ts            Conversions API (evento Contact)
    notify/whatsmiau.ts     envio de mensagens para o grupo
    firebase.ts rate-limit.ts
scripts/  og-images.mjs, optimize-images.sh
tests/    *.test.ts (pnpm test); *.live.ts só sob demanda (envio real)
docs/     guias por assunto
```

## Como fazer as tarefas comuns

- **Novo projeto a partir do template:** siga [docs/01-novo-projeto.md](docs/01-novo-projeto.md).
- **Novo hook (variação para um anúncio):** copie um item de `HOOKS` em `src/content/hooks.ts`, mude
  `slug` e textos, rode `pnpm og` (o teste de SEO falha se faltar a OG). URL: `/h/<slug>`.
- **Nova seção:** crie a função em `src/components/landing/sections.tsx` (Server Component), textos em
  `src/content/site.ts`, inclua em `landing-page.tsx` na ordem do argumento de venda.
- **Nova imagem:** PNG em `design/raw/`, linha em `scripts/optimize-images.sh`, larguras e alt em
  `src/content/images.ts`, `pnpm images`, use `<Picture>`. Só a imagem do topo leva `priority`.
- **Novo ícone:** adicione o `path` em `src/components/landing/icons.tsx` (não instale biblioteca).
- **Novo evento de métrica:** `track("nome", props, { meta: "NomeNaMeta" })` em `src/lib/track.ts`.
  Só marcos (Himetrica: 10 eventos/min/visitante). Nunca mande dado pessoal para pixels.
- **Mudar a marca:** bloco `@theme` em `globals.css`, cores `C` em `scripts/og-images.mjs`, fonte em
  `layout.tsx` (+ `FONT` no script de OG), `logo.tsx` e `icon.svg`. Depois `pnpm og`.
- **Mudar o destino dos avisos:** `NOTIFY_RECIPIENTS` (grupos `...@g.us` ou números, separados por vírgula).

## Convenções

- TypeScript estrito; sem `any`. Funções puras onde der (ver `server/clicks/click.ts`) e testadas.
- Comentários de código em português, explicando o **porquê**. Textos de interface em português correto.
- Tailwind com os tokens da marca (`bg-brand`, `text-ink`, `bg-accent`...), nunca cor solta repetida.
- Servidor: rotas finas → `getContainer()` → serviço. Integrações externas atrás de interface
  (`ClickStore`, `Notifier`, `Conversions`) para testar sem rede.
- Integração sem variável de ambiente = desligada silenciosamente (com `console.warn` no servidor),
  nunca erro para o visitante.
- Testes com `vi.fn<(...) => ...>` tipado; nada de rede nos testes normais.

## Verificação antes de entregar

1. `pnpm check` verde.
2. `pnpm build` sem erro e as páginas como `○` (estáticas) na tabela de rotas.
3. Abriu no celular (ou emulação 390px): título não estoura, botão largo, barra fixa aparece ao rolar.
4. Clique no botão abre `wa.me/<número>?text=...(cód: <código>)`.
5. Para mudanças de peso: Lighthouse mobile (ver docs/02-performance.md) sem regressão.
