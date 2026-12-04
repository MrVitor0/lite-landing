# Performance: por que é leve e como manter

Quem chega de anúncio está no celular, em rede móvel, e nunca visitou o site (cache vazio). Cada
segundo de carregamento perde clique. Por isso a régua é **celular + 4G lento + primeira visita**.

## Orçamento

| Métrica (Lighthouse mobile) | Meta |
|---|---|
| Performance | ≥ 90 |
| LCP | ≤ 2,5–3 s (4G lento simulado) |
| CLS | 0 |
| TBT | ≤ 150 ms |
| Peso total da primeira visita | ≤ ~350 KB |
| JS próprio no navegador | só `whatsapp-host.tsx` (poucos KB) |

O piso de JS é o runtime do React/Next (~140 KB gzip). Abaixo disso, só saindo do Next (Astro, HTML puro).

## O que já está feito (e por quê)

1. **Página estática.** Todas as páginas são geradas no build (`○` na tabela do `pnpm build`). O
   servidor só entra em `/api/*`.
2. **Server Components.** Seções, FAQ (`<details>`), faixa animada (CSS) e header não mandam JS.
3. **Um componente cliente.** `whatsapp-host.tsx`: clique do botão + barra fixa. Nada mais hidrata.
4. **CSS embutido no HTML** (`experimental.inlineCss` em `next.config.ts`): o Tailwind gera ~8 KB
   gzip; embutir elimina a requisição que bloqueia a primeira pintura.
5. **Fonte só nos títulos.** Uma fonte variável, subset `latin`, via `next/font` (servida pelo próprio
   site, com `display: swap`). O corpo usa a fonte do sistema: zero download.
6. **Imagens pré-otimizadas.** AVIF + WebP em várias larguras (`pnpm images`), `<picture>` com
   `srcset`/`sizes`, `width`/`height` (CLS 0). Só a imagem do topo é `priority` (eager + fetchpriority
   high); o resto é `loading="lazy"`. Sem otimizador de imagem em runtime.
7. **Ícones em SVG inline** (`icons.tsx`, `logo.tsx`): nenhuma biblioteca de ícones no bundle.
8. **Terceiros depois.** Himetrica e pixel da Meta em `afterInteractive` (precisam pegar quem sai
   rápido); Web Vitals, erros e GA em `lazyOnload`. Tudo opcional por variável.
9. **Servidor fora do caminho.** O clique responde 204 na hora; Firestore, aviso e Conversions API
   rodam em `after()`. No celular, o redirecionamento espera no máximo 400 ms.
10. **Acessibilidade de graça.** HTML semântico, foco visível, `prefers-reduced-motion` respeitado.

## Como medir

```bash
pnpm build && pnpm start
# Chrome DevTools → Lighthouse → Mobile → Performance (janela anônima, sem extensões)
# ou: npx lighthouse http://localhost:3000 --form-factor=mobile --view
```

Meça também em produção (PageSpeed Insights) depois do deploy: a Vercel serve com HTTP/2 e cache de borda.

## Antes de adicionar algo

- Precisa de JS no navegador? Dá para fazer com HTML/CSS (`<details>`, `:target`, animação CSS)?
- Biblioteca nova: quanto pesa (gzip)? Use [bundlephobia](https://bundlephobia.com). Importa só o que usa?
- Script de terceiro: carregue com `next/script` e a estratégia mais tardia que funcione.
- Imagem nova: passou pelo `pnpm images`? Tem `alt`, `sizes` certo e não é `priority`?
- Vídeo: use poster leve e carregue só no clique (o mesmo padrão "baixa ao apertar play").
- Depois: `pnpm build` e Lighthouse de novo. Regrediu? Reverta ou compense.
