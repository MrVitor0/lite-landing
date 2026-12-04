// Meta Conversions API: manda o "Contact" (clique no botao do WhatsApp) tambem pelo servidor. Pega
// quem tem bloqueador de anuncio ou iOS limitando o pixel; IP, navegador e os cookies do pixel
// (_fbp/_fbc) ajudam a Meta a achar quem clicou no anuncio.
// O evento do navegador e o do servidor usam o mesmo event_id: a Meta conta um so.
// Docs: https://developers.facebook.com/docs/marketing-api/conversions-api

import "server-only";

import { createHash } from "node:crypto";

import type { Click } from "@/server/clicks/click";

export type MetaCapiConfig = {
  pixelId: string;
  accessToken: string;
  /** Codigo do "Testar eventos" do Gerenciador de Eventos. So para teste; tire em producao. */
  testEventCode?: string;
  apiVersion: string;
  timeoutMs: number;
};

/** Dados da requisicao que a Meta usa para casar o evento com a pessoa. */
export type RequestContext = {
  eventId?: string;
  ip?: string;
  userAgent?: string;
  /** Pagina onde o clique aconteceu. */
  url?: string;
  /** Cookies _fbp e _fbc criados pelo pixel. */
  fbp?: string;
  fbc?: string;
};

export type Conversions = { contact(click: Click, ctx: RequestContext): Promise<void> };

type Fetch = typeof fetch;

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** fbc a partir do fbclid do anuncio, quando o cookie _fbc nao veio (formato da Meta, subdominio 1). */
export function fbcFromClickId(fbclid: string | undefined, firstSeenMs: number): string | undefined {
  return fbclid ? `fb.1.${firstSeenMs}.${fbclid}` : undefined;
}

export function buildContactEvent(click: Click, ctx: RequestContext) {
  const atMs = Date.parse(click.at);
  const user = {
    country: [sha256("br")],
    client_ip_address: ctx.ip,
    client_user_agent: ctx.userAgent,
    fbp: ctx.fbp,
    fbc: ctx.fbc ?? fbcFromClickId(click.fbclid, atMs),
  };
  return {
    event_name: "Contact",
    event_time: Math.floor(atMs / 1000),
    event_id: ctx.eventId,
    action_source: "website",
    event_source_url: ctx.url,
    user_data: Object.fromEntries(Object.entries(user).filter(([, v]) => v)),
    custom_data: {
      content_name: click.hook,
      content_category: click.code,
      utm_source: click.utm_source ?? undefined,
      utm_campaign: click.utm_campaign ?? undefined,
    },
  };
}

export class MetaConversions implements Conversions {
  constructor(
    private readonly config: MetaCapiConfig,
    private readonly fetchImpl: Fetch = fetch,
  ) {}

  async contact(click: Click, ctx: RequestContext): Promise<void> {
    const { pixelId, accessToken, apiVersion, testEventCode, timeoutMs } = this.config;
    const url = `https://graph.facebook.com/${apiVersion}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`;
    const res = await this.fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [buildContactEvent(click, ctx)], ...(testEventCode ? { test_event_code: testEventCode } : {}) }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Meta CAPI HTTP ${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`);
  }
}
