# Botão do WhatsApp, contagem de cliques e avisos

## O link

```
https://wa.me/<NEXT_PUBLIC_WHATSAPP_NUMBER>?text=<WHATSAPP.message com {code}>
```

- `{code}` = `utm_content` da URL do anúncio; sem ele, o slug do hook (`principal`, `sem-risco`...).
  Gerado por `adCode()` em `src/lib/whatsapp.ts` (limpa caracteres estranhos, máx. 60).
- As UTMs e o `fbclid` vão para o `sessionStorage` na primeira visita (`src/lib/attribution.ts`).
  Navegar sem UTM não apaga; chegar por outro anúncio (URL com UTM) substitui.
- O HTML já sai com o link do hook (funciona sem JS). O `whatsapp-host` troca pelo `utm_content`.
- No anúncio use: `https://seu-site.com/h/<slug>?utm_source=meta&utm_campaign=<campanha>&utm_content=<criativo>`.
  Na Meta dá para usar os parâmetros dinâmicos: `utm_content={{ad.name}}`.

## O clique (`src/components/landing/whatsapp-host.tsx`)

1. Gera um `eventId` e dispara no pixel `Contact` + `WhatsappClick` (`content_name` = hook,
   `content_category` = código) e `whatsapp_clicado` no Himetrica.
2. Manda `POST /api/clicks` com `fetch(keepalive)` (sobrevive à troca de página).
3. **Celular:** `preventDefault` e abre na mesma aba (vai direto para o app) assim que o registro sai,
   ou no máximo em 400 ms. **Computador / Ctrl+clique:** deixa o `target="_blank"` abrir na hora.

O pixel da Meta não tem `eventCallback`; a espera é pelo registro do servidor, que leva o mesmo
`Contact` pela Conversions API.

## O servidor (`src/app/api/clicks/route.ts` → `src/server/clicks/`)

- Responde `204` na hora. Limite por IP (`CLICKS_RATE_LIMIT_*`, padrão 20/10 min): acima disso
  responde igual, mas não conta. Hook desconhecido é ignorado.
- Em `after()`: grava o clique, dispara o aviso se for múltiplo de N e manda o `Contact` à Meta.
  Nenhuma falha chega ao visitante; erros vão para o log com prefixo `[cliques]`.

### Firestore

| Documento | Conteúdo |
|---|---|
| `clicks/<auto>` | `day`, `at` (UTC), `atBrt`, `hook`, `code`, `utm_source`, `utm_campaign`, `utm_content`, `device`, `os`, `origem` (botão) |
| `click_stats/<AAAA-MM-DD>` | `total`, `byContent` (por código), `byHook` |
| `click_stats/total` | `count` (base do aviso a cada N) |

Tudo numa transação: dois cliques simultâneos nunca recebem o mesmo número. `firestore.rules` nega
qualquer acesso do navegador; o servidor usa a conta de serviço (Admin SDK).
Sem Firebase, conta em memória (bom para dev; na Vercel cada instância teria a sua contagem).

Publicar as regras: `firebase deploy --only firestore:rules --project <id>`.

## Avisos no WhatsApp da equipe (WhatsMiau)

- **A cada N cliques** (`CLICK_ALERT_EVERY`, padrão 10):
  `🔔 <Nome>: +10 cliques no botão (total hoje: X). Top anúncio: <código>.`
- **Resumo diário** às 12:00 UTC = 9h de Brasília (`vercel.json` → `/api/cron/resumo-diario`): cliques
  de ontem por `utm_content`. A rota exige `Authorization: Bearer <CRON_SECRET>`; a Vercel envia sozinha
  quando a variável existe. No plano Hobby o horário pode variar dentro da hora.
- Destinatários: `NOTIFY_RECIPIENTS` (ID de grupo `...@g.us` ou número). Para achar o ID do grupo:
  `GET https://api.whatsmiau.dev/v2/group/fetchAllGroups/<instância>` com o header `apikey`
  (o número da instância precisa estar no grupo).
- Teste real: `pnpm notify:test` (lê o `.env`, manda uma mensagem de verdade).

## Testar

- Unitários: `tests/clicks.test.ts` (link, códigos, aparelho, contagem, aviso, resumo).
- No celular: iPhone/Safari e Android/Chrome. O app tem que abrir com a mensagem preenchida.
- Disparar o resumo na mão: `curl -H "Authorization: Bearer $CRON_SECRET" https://seu-site.com/api/cron/resumo-diario`
  (isso manda a mensagem de verdade).
