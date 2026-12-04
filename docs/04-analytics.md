# Métricas: Himetrica, Meta Pixel + Conversions API, Google Analytics

Tudo em `src/components/analytics.tsx` (tags) e `src/lib/track.ts` (eventos). Cada integração liga
só com a sua variável; sem ela, nada é carregado.

## Eventos

| Momento | Himetrica | Meta Pixel | Conversions API | GA |
|---|---|---|---|---|
| Página carregou | visita (automático) | `PageView` | não | `page_view` |
| Clique no botão do WhatsApp | `whatsapp_clicado` {hook, utm_content, origem} | `Contact` (padrão) + `WhatsappClick` (personalizado) {content_name, content_category} | `Contact` com o mesmo `event_id` | `contact` |
| Evento seu | `track("nome", props, { meta: "Nome" })` | personalizado (se `meta`) | não | `nome` |

`Contact` é evento **padrão** da Meta: dá para otimizar campanha por ele. Personalizados servem para
relatório e públicos.

## Himetrica

- Crie o projeto em [himetrica.com](https://www.himetrica.com) e copie a **chave pública** (`hm_...`,
  nunca a secreta `hm_sk_`) para `HIMETRICA_PUBLIC_KEY`. É lida no servidor e vai no HTML.
- Carrega `tracker.js` (visitas, `afterInteractive`), `vitals.js` (Web Vitals) e `errors.js` (erros de JS),
  esses dois em `lazyOnload`.
- O script não tem fila própria: `track.ts` enfileira até ele chegar (desiste em 30 s, ex.: adblock).
- Limite: **10 eventos por minuto por visitante**. Só marcos, nunca por tecla/rolagem.

## Meta Pixel + Conversions API

1. **Pixel:** Gerenciador de Eventos → Conectar fonte de dados → Web → copie o ID para
   `NEXT_PUBLIC_META_PIXEL_ID` (entra no build: faça novo deploy).
2. **Conversions API:** no pixel → Configurações → API de Conversões → *Gerar token de acesso*.
   Coloque em `META_CAPI_TOKEN` (segredo, só servidor). A Meta mostra o token uma vez só.
3. **Domínio:** Gerenciador de Negócios → Segurança da marca → Domínios → meta tag → só o código em
   `META_DOMAIN_VERIFICATION`.
4. **Testar:** Gerenciador de Eventos → *Testar eventos* → copie o código (`TEST123`) para
   `META_TEST_EVENT_CODE`, deploy, clique no botão. O `Contact` deve aparecer como **Navegador** e
   **Servidor**, deduplicado. Depois **apague** `META_TEST_EVENT_CODE`.

O que vai para a Meta pelo servidor (`src/server/meta/capi.ts`): IP, user agent, `_fbp`/`_fbc` (cookies
do pixel; o `fbc` é refeito a partir do `fbclid` quando o cookie não existe), país com hash, hook, código
e campanha. **Nenhum dado de contato.** Versão da Graph API: `META_API_VERSION` (padrão `v27.0`).

## Google Analytics 4

`NEXT_PUBLIC_GA_ID=G-XXXX`. Carrega em `lazyOnload` (por último). O clique vira o evento `contact`.

## UTMs recomendadas

```
?utm_source=meta&utm_medium=paid&utm_campaign=<campanha>&utm_content=<criativo>
```

O `utm_content` é o que aparece na mensagem do WhatsApp, no aviso "Top anúncio" e no resumo diário:
use nomes curtos e únicos por criativo (`AD11_video`, `CAR01`).

## Privacidade

Ligou ou desligou uma integração? Atualize `src/app/privacidade/page.tsx`. Nunca mande telefone,
e-mail ou nome para pixels.
