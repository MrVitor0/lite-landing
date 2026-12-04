// Conversions API da Meta: formato do evento Contact, dedup com o pixel e que ela nunca trava o clique.
import { describe, expect, it, vi } from "vitest";

import { cleanEventId, META_PIXEL_ID } from "@/lib/meta";
import { parseClick } from "@/server/clicks/click";
import { ClickService } from "@/server/clicks/service";
import { MemoryClickStore } from "@/server/clicks/store";
import { readServerConfig } from "@/server/config";
import { buildContactEvent, fbcFromClickId, MetaConversions } from "@/server/meta/capi";

const HOOKS = new Set(["ofertas"]);
const NOW = new Date("2026-12-01T12:00:00Z");
const BODY = { hook: "ofertas", utm_content: "AD11_video", utm_campaign: "teste", fbclid: "AbC123", origem: "topo" };
const quiet = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };

function click() {
  const c = parseClick(BODY, "Mozilla/5.0 (iPhone)", HOOKS, NOW);
  if (!c) throw new Error("fixture");
  return c;
}

describe("evento Contact da Conversions API", () => {
  it("usa o mesmo event_id do pixel e os parametros do botao", () => {
    const e = buildContactEvent(click(), { eventId: "evt-12345678", ip: "200.1.2.3", userAgent: "UA", url: "https://exemplo.com.br/h/ofertas", fbp: "fb.1.1.2" });
    expect(e).toMatchObject({ event_name: "Contact", event_id: "evt-12345678", action_source: "website", event_time: 1796126400 });
    expect(e.custom_data).toMatchObject({ content_name: "ofertas", content_category: "AD11_video" });
    expect(e.user_data).toMatchObject({ client_ip_address: "200.1.2.3", client_user_agent: "UA", fbp: "fb.1.1.2" });
  });

  it("monta o fbc a partir do fbclid quando o cookie nao veio, sem trocar o cookie quando veio", () => {
    expect(buildContactEvent(click(), {}).user_data.fbc).toBe("fb.1.1796126400000.AbC123");
    expect(buildContactEvent(click(), { fbc: "fb.1.9.cookie" }).user_data.fbc).toBe("fb.1.9.cookie");
    expect(fbcFromClickId(undefined, 1)).toBeUndefined();
  });

  it("posta no endpoint do pixel com o token", async () => {
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response('{"events_received":1}', { status: 200 }));
    const capi = new MetaConversions({ pixelId: "123", accessToken: "tok en", apiVersion: "v27.0", timeoutMs: 1000, testEventCode: "TEST1" }, fetchMock as unknown as typeof fetch);
    await capi.contact(click(), { eventId: "evt-12345678" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://graph.facebook.com/v27.0/123/events?access_token=tok%20en");
    const body = JSON.parse(String(init.body));
    expect(body.test_event_code).toBe("TEST1");
    expect(body.data[0].event_id).toBe("evt-12345678");
  });

  it("Meta fora do ar nao derruba o clique (so log)", async () => {
    const store = new MemoryClickStore();
    const service = new ClickService(store, null, { contact: vi.fn(async () => Promise.reject(new Error("HTTP 500"))) }, HOOKS, 10, quiet);
    await expect(service.handle(click(), { eventId: "evt-12345678" })).resolves.toBeUndefined();
    expect(store.clicks).toHaveLength(1);
    expect(quiet.warn).toHaveBeenCalled();
  });
});

describe("config da Meta", () => {
  it("liga a Conversions API so com token e pixel configurados", async () => {
    expect(readServerConfig({}).metaCapi).toBeFalsy();
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123456");
    const { readServerConfig: read } = await import("@/server/config");
    expect(read({ META_CAPI_TOKEN: " abc " }).metaCapi).toMatchObject({ pixelId: "123456", accessToken: "abc", apiVersion: "v27.0" });
    vi.unstubAllEnvs();
  });

  it("sem NEXT_PUBLIC_META_PIXEL_ID o pixel fica desligado", () => {
    expect(META_PIXEL_ID).toBe("");
  });

  it("aceita so event ids no formato gerado", () => {
    expect(cleanEventId("1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed")).toBeTruthy();
    expect(cleanEventId("x")).toBeUndefined();
    expect(cleanEventId("<script>alert(1)</script>")).toBeUndefined();
    expect(cleanEventId(42)).toBeUndefined();
  });
});
