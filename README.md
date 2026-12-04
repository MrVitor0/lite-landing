# Lite Landing ⚡

Template open source de **landing page leve e otimizada para vendas**: o visitante vem do anúncio,
entende a oferta em segundos e cai direto numa conversa de WhatsApp com a mensagem pronta e o código do
anúncio que o trouxe. Sem formulário, sem fricção, com as métricas que importam para quem vende.

Nasceu da landing do [Sonorizei](https://sonorizei.vercel.app) e foi extraído para servir de base
para os próximos projetos.

> Lighthouse no celular (4G lento simulado): Performance 92+, Acessibilidade/Boas práticas/SEO 100,
> CLS 0. Página inteira em ~300 KB (medido no projeto de origem).

## O que vem pronto

| | |
|---|---|
| **Página estática** | Next.js 16 (App Router, Cache Components), Server Components, CSS embutido no HTML |
| **CTA direto no WhatsApp** | `wa.me` com mensagem pronta + código do anúncio (`utm_content` ou hook da página) |
| **Variações por criativo** | `/h/<slug>`: mesmo layout, título/subtítulo/imagem diferentes (message match com o anúncio) |
| **Meta Ads** | Pixel (`PageView`, `Contact`, `WhatsappClick`) + **Conversions API** com o mesmo `event_id` (dedup) |
| **Himetrica** | Visitas, Web Vitals, erros e evento `whatsapp_clicado` com hook/anúncio/botão |
| **Google Analytics** | Opcional, carregado por último |
| **Contagem de cliques** | Firestore (transação), por dia, por anúncio e por hook |
| **Avisos no WhatsApp da equipe** | WhatsMiau: a cada N cliques e resumo diário às 9h (cron da Vercel) |
| **SEO** | Metadata por hook, canonical, `noindex` nas variações, JSON-LD (Organization, WebSite, Service com preço, FAQPage), sitemap, robots, manifest |
| **Imagens de compartilhamento** | `pnpm og` gera uma OG 1200×630 por hook + favicon e ícones a partir do `icon.svg` |
| **Imagens responsivas** | `pnpm images` gera AVIF + WebP em várias larguras; `<Picture>` sem otimizador em runtime |
| **Privacidade** | Página `/privacidade` (LGPD) já alinhada com as integrações |
| **Testes** | Vitest: link do WhatsApp, cliques, avisos, Conversions API, SEO |

## Começar um projeto novo

```bash
# 1. Crie o repositório a partir do template (botão "Use this template" no GitHub) ou:
gh repo create minha-landing --template MrVitor0/lite-landing --private --clone
cd minha-landing

# 2. Instale e rode
pnpm install
cp .env.example .env.local      # preencha pelo menos NEXT_PUBLIC_WHATSAPP_NUMBER
pnpm dev                        # http://localhost:3000
```

Depois siga o checklist em **[docs/01-novo-projeto.md](docs/01-novo-projeto.md)**: marca, textos,
imagens, OG, integrações e deploy, nessa ordem.

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` / `pnpm start` | Build e servidor de produção |
| `pnpm check` | Lint + tipos + testes (rode antes de cada commit) |
| `pnpm test` | Só os testes |
| `pnpm images` | `design/raw/*.png` → `public/img/*-<largura>.{avif,webp}` (precisa de ffmpeg) |
| `pnpm og` | Imagens OG por hook, favicon e ícones (precisa de Chrome/Edge e ffmpeg) |
| `pnpm notify:test` | Manda uma mensagem REAL de teste para os destinatários do WhatsMiau (lê o `.env`) |

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| nome, preço, textos, FAQ, passos, benefícios, mensagem do WhatsApp | `src/content/site.ts` |
| variações por anúncio (hooks) | `src/content/hooks.ts` |
| imagens | `design/raw/` + `src/content/images.ts` + `scripts/optimize-images.sh` |
| cores, fonte, botão, sombras | `src/app/globals.css` (`@theme`) + `src/app/layout.tsx` (fonte) |
| logo e favicon | `src/components/brand/logo.tsx` + `src/app/icon.svg` |
| seções da página | `src/components/landing/` |
| eventos do pixel / Himetrica | `src/lib/track.ts` |
| avisos e contagem de cliques | `src/server/clicks/`, `src/server/notify/whatsmiau.ts` |

## Documentação

| Doc | Assunto |
|---|---|
| [AGENTS.md](AGENTS.md) | Guia para agentes de IA (e humanos): regras, arquitetura, convenções |
| [docs/01-novo-projeto.md](docs/01-novo-projeto.md) | Checklist para transformar o template num site real |
| [docs/02-performance.md](docs/02-performance.md) | Por que é leve, orçamento de performance e como medir |
| [docs/03-whatsapp-e-cliques.md](docs/03-whatsapp-e-cliques.md) | Fluxo do botão, contagem, avisos e resumo diário |
| [docs/04-analytics.md](docs/04-analytics.md) | Himetrica, Meta Pixel + Conversions API, GA, UTMs |
| [docs/05-seo.md](docs/05-seo.md) | Metadata, hooks, JSON-LD, OG, sitemap |
| [docs/06-deploy.md](docs/06-deploy.md) | Vercel, variáveis, Firebase, cron, Docker |
| [docs/07-conteudo-e-copy.md](docs/07-conteudo-e-copy.md) | Como escrever hooks e textos que vendem |

## Stack

Next.js 16 · React 19 · Tailwind CSS 4 · TypeScript · Vitest · firebase-admin (só no servidor) ·
pnpm. Nenhuma biblioteca de UI, ícones ou animação no navegador.

## Licença

[MIT](LICENSE)
