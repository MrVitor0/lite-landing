# Deploy

## Vercel (recomendado)

1. Importe o repositório na Vercel (framework detectado: Next.js; nada a configurar no build).
2. Cadastre as variáveis de `.env.example` que for usar em **Settings → Environment Variables**
   (Production). As `NEXT_PUBLIC_*` entram no build: mudou, faça **Redeploy**.
3. Domínio: **Settings → Domains**. Depois ajuste `PRODUCTION_URL` em `src/content/site.ts` (ou
   `NEXT_PUBLIC_SITE_URL`) e rode `pnpm og` se o domínio aparece em algum lugar.
4. Cron do resumo diário: já declarado em `vercel.json` (`0 12 * * *` = 9h BRT). Só precisa de
   `CRON_SECRET` (`openssl rand -hex 32`). Veja em **Settings → Cron Jobs**.
5. Cada push na `main` publica sozinho. Logs: `vercel logs <url>` ou o painel (busque `[cliques]`).

### Firebase (contagem de cliques)

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com) e ative o Firestore
   (modo produção, região `southamerica-east1` para o Brasil).
2. Publique as regras fechadas: `firebase deploy --only firestore:rules --project <id>`.
3. Configurações do projeto → Contas de serviço → *Gerar nova chave privada*. Do JSON, copie
   `project_id`, `client_email` e `private_key` para `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`
   e `FIREBASE_PRIVATE_KEY` (a chave pode ficar numa linha com `\n`; o código desfaz).

### WhatsMiau (avisos)

`WHATSMIAU_API_KEY`, `WHATSMIAU_INSTANCE`, `NOTIFY_RECIPIENTS` (grupo `...@g.us` ou números,
separados por vírgula). Teste local: `pnpm notify:test`.

## Docker / VPS

```bash
docker build -t minha-landing \
  --build-arg NEXT_PUBLIC_SITE_URL=https://seu-dominio.com.br \
  --build-arg NEXT_PUBLIC_WHATSAPP_NUMBER=5511999999999 \
  --build-arg NEXT_PUBLIC_META_PIXEL_ID=... .
docker run -p 3000:3000 --env-file .env minha-landing
```

Saída `standalone` do Next (servidor Node enxuto). Fora da Vercel não há cron: agende uma chamada a
`/api/cron/resumo-diario` com `Authorization: Bearer <CRON_SECRET>` (cron do sistema, GitHub Actions...).

## Depois do deploy

- [ ] Abrir no celular e clicar no botão (iPhone e Android)
- [ ] Meta → Testar eventos: `Contact` do navegador e do servidor
- [ ] Firestore: aparecem `clicks` e `click_stats`
- [ ] PageSpeed Insights (mobile) na URL de produção
- [ ] Search Console: enviar o `sitemap.xml`
