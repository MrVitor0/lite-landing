# Checklist: do template ao site no ar

Siga na ordem. Cada passo diz o arquivo e como conferir.

## 1. Criar o repositório

```bash
gh repo create minha-landing --template MrVitor0/lite-landing --private --clone
cd minha-landing && pnpm install && cp .env.example .env.local
```

## 2. Oferta e textos (`src/content/site.ts`)

- [ ] `SITE.name`, `SITE.tagline`, `PRODUCTION_URL` (domínio final)
- [ ] `OFFER`: preço exibido **e** `priceValue` (o teste garante que batem), garantia, nome do serviço
- [ ] `WHATSAPP.message`: a mensagem pronta. Mantenha o `{code}`: é ele que diz de qual anúncio veio
- [ ] `WHATSAPP.chatName`, `CTA_LABEL`, `CTA_SHORT`, `REASSURANCE`
- [ ] `TICKER`, `STEPS`, `DEMO_CHAT`, `BENEFITS`, `FAQ` (o FAQ também vira JSON-LD para o Google)
- [ ] Títulos fixos das seções em `src/components/landing/sections.tsx` (`SectionTitle`, `FinalCta`)

Guia de escrita: [07-conteudo-e-copy.md](07-conteudo-e-copy.md).

## 3. Hooks (`src/content/hooks.ts`)

- [ ] O hook `principal` é a home (`/`) e a única página indexada
- [ ] Um hook por ângulo de anúncio, com o título repetindo a promessa do criativo
- [ ] `meta.title` (~60 caracteres) e `meta.description` (~155) em cada um

## 4. Marca

- [ ] Cores: bloco `@theme` em `src/app/globals.css` **e** a constante `C` em `scripts/og-images.mjs`
- [ ] Fonte dos títulos: import em `src/app/layout.tsx` **e** `FONT` em `scripts/og-images.mjs`
- [ ] Logo: `src/components/brand/logo.tsx` (SVG inline) **e** `src/app/icon.svg`
- [ ] Confira contraste AA do texto sobre o fundo (DevTools → Lighthouse → Acessibilidade)

## 5. Imagens

- [ ] Troque `design/raw/hero.png` (quadrada, ≥ 1200 px) pela imagem real
- [ ] Mais imagens: adicione em `scripts/optimize-images.sh` e `src/content/images.ts`
- [ ] `pnpm images` (ffmpeg com libaom-av1 e libwebp)
- [ ] Opcional: `design/raw/og-<slug>.png` para uma arte específica na OG de um hook
- [ ] `pnpm og` (Chrome/Edge + ffmpeg + internet para a fonte) e abra `public/og/*.jpg` para conferir

## 6. Integrações (cada uma é opcional)

| Integração | Variáveis | Doc |
|---|---|---|
| Botão do WhatsApp | `NEXT_PUBLIC_WHATSAPP_NUMBER` | [03](03-whatsapp-e-cliques.md) |
| Himetrica | `HIMETRICA_PUBLIC_KEY` | [04](04-analytics.md) |
| Meta Pixel + CAPI | `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN`, `META_DOMAIN_VERIFICATION` | [04](04-analytics.md) |
| Google Analytics | `NEXT_PUBLIC_GA_ID` | [04](04-analytics.md) |
| Contagem de cliques | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | [03](03-whatsapp-e-cliques.md) |
| Avisos no grupo | `WHATSMIAU_API_KEY`, `WHATSMIAU_INSTANCE`, `NOTIFY_RECIPIENTS`, `CLICK_ALERT_EVERY`, `CRON_SECRET` | [03](03-whatsapp-e-cliques.md) |
| Search Console / Bing | `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | [05](05-seo.md) |

## 7. Privacidade

- [ ] Revise `src/app/privacidade/page.tsx`: precisa citar exatamente as integrações que você ligou

## 8. Conferir e publicar

- [ ] `pnpm check` e `pnpm build`
- [ ] Teste no celular de verdade (iPhone/Safari e Android/Chrome): o botão abre o app com a mensagem
- [ ] Deploy: [06-deploy.md](06-deploy.md)
- [ ] Meta → Gerenciador de Eventos → Testar eventos: `Contact` chega do navegador **e** do servidor
- [ ] Lighthouse mobile: [02-performance.md](02-performance.md)
