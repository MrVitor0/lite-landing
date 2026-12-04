// Botao do WhatsApp: link e mensagem, origem do clique, contagem, aviso a cada N e resumo diario.
import { describe, expect, it, vi } from "vitest";

import { readAttributionFromUrl, hasCampaign } from "@/lib/attribution";
import { SITE } from "@/content/site";
import { adCode, whatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import { brtDay, brtYesterday, deviceFrom, formatAlert, formatDailySummary, parseClick, type Click } from "@/server/clicks/click";
import { ClickService } from "@/server/clicks/service";
import { MemoryClickStore } from "@/server/clicks/store";
import { readServerConfig } from "@/server/config";
import type { NotifyResult } from "@/server/notify/whatsmiau";

const HOOKS = new Set(["principal", "sem-risco", "ofertas"]);
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36";
const quiet = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };

function at(iso: string, body: Record<string, unknown>, ua = IPHONE): Click {
  const c = parseClick(body, ua, HOOKS, new Date(iso));
  if (!c) throw new Error("fixture");
  return c;
}

function notifier() {
  const sent: string[] = [];
  return { sent, send: vi.fn(async (text: string): Promise<NotifyResult> => (sent.push(text), { sent: 1, failed: [] })) };
}

describe("link do WhatsApp", () => {
  it("monta o wa.me com o numero e a mensagem com o codigo, codificada", () => {
    expect(whatsappMessage("AD11_video", "Oi! Quero (cód: {code})")).toBe("Oi! Quero (cód: AD11_video)");
    const url = new URL(whatsappUrl("AD11_video", "5511999999999"));
    expect(url.origin + url.pathname).toBe("https://wa.me/5511999999999");
    expect(url.searchParams.get("text")).toContain("(cód: AD11_video)");
  });

  it("codigo: utm_content, ou o hook quando nao veio de anuncio", () => {
    expect(adCode("AD11_video", "sem-risco")).toBe("AD11_video");
    expect(adCode(undefined, "sem-risco")).toBe("sem-risco");
    expect(adCode("   ", "sem-risco")).toBe("sem-risco");
    expect(adCode("ad 11 / vídeo<x>", "principal")).toBe("ad_11_vídeo_x");
  });

  it("le UTMs e fbclid da URL; navegar sem UTM nao conta como campanha nova", () => {
    const a = readAttributionFromUrl("?utm_source=meta&utm_content=AD11_video&fbclid=Ab1&x=1", "");
    expect(a).toEqual({ utm_source: "meta", utm_content: "AD11_video", fbclid: "Ab1" });
    expect(hasCampaign(a)).toBe(true);
    expect(hasCampaign(readAttributionFromUrl("", "https://instagram.com/"))).toBe(false);
  });
});

describe("clique recebido pelo servidor", () => {
  it("guarda data/hora de Brasilia, hook, UTMs e aparelho", () => {
    const c = at("2026-12-03T02:30:00Z", { hook: "ofertas", utm_source: "meta", utm_campaign: "fase1", utm_content: "AD11_video", origem: "topo" });
    expect(c).toMatchObject({
      day: "2026-12-02", // 23h30 de Brasilia ainda e dia 2
      hook: "ofertas",
      code: "AD11_video",
      utm_source: "meta",
      utm_campaign: "fase1",
      utm_content: "AD11_video",
      device: "celular",
      os: "iOS",
      origem: "topo",
    });
    expect(c.atBrt).toContain("02/12/2026");
    expect(c.atBrt).toContain("23:30");
  });

  it("ignora hook desconhecido e corpo invalido", () => {
    expect(parseClick({ hook: "nao-existe" }, IPHONE, HOOKS)).toBeNull();
    expect(parseClick(null, IPHONE, HOOKS)).toBeNull();
    expect(parseClick("x", IPHONE, HOOKS)).toBeNull();
  });

  it("detecta o aparelho", () => {
    expect(deviceFrom(IPHONE)).toEqual({ device: "celular", os: "iOS" });
    expect(deviceFrom("Mozilla/5.0 (Linux; Android 14; SM-A146M) Chrome/140 Mobile Safari/537.36")).toEqual({ device: "celular", os: "Android" });
    expect(deviceFrom(WINDOWS)).toEqual({ device: "computador", os: "Windows" });
    expect(deviceFrom(undefined)).toEqual({ device: "computador", os: "outro" });
  });

  it("dia de Brasilia e ontem", () => {
    expect(brtDay(new Date("2026-12-03T12:00:00Z"))).toBe("2026-12-03");
    expect(brtYesterday(new Date("2026-12-03T12:00:00Z"))).toBe("2026-12-02");
  });
});

describe("aviso a cada N cliques", () => {
  it("manda no 10o, 20o... clique com o total do dia e o top anuncio", async () => {
    const n = notifier();
    const service = new ClickService(new MemoryClickStore(), n, null, HOOKS, 10, quiet);
    for (let i = 0; i < 9; i++) await service.handle(at("2026-12-03T15:00:00Z", { hook: "ofertas", utm_content: i < 6 ? "AD11_video" : "AD09" }), {});
    expect(n.send).not.toHaveBeenCalled();
    await service.handle(at("2026-12-03T15:00:00Z", { hook: "sem-risco" }), {});
    expect(n.sent).toEqual([`🔔 ${SITE.name}: +10 cliques no botão (total hoje: 10). Top anúncio: AD11_video.`]);
    for (let i = 0; i < 10; i++) await service.handle(at("2026-12-03T16:00:00Z", { hook: "principal" }), {});
    expect(n.sent).toHaveLength(2);
    expect(n.sent[1]).toBe(`🔔 ${SITE.name}: +10 cliques no botão (total hoje: 20). Top anúncio: principal.`);
  });

  it("N vem do CLICK_ALERT_EVERY (padrao 10)", () => {
    expect(readServerConfig({}).clickAlertEvery).toBe(10);
    expect(readServerConfig({ CLICK_ALERT_EVERY: "25" }).clickAlertEvery).toBe(25);
    expect(readServerConfig({ CLICK_ALERT_EVERY: "0" }).clickAlertEvery).toBe(10);
  });

  it("banco fora do ar nao quebra nada (so log)", async () => {
    const store = { record: vi.fn(async () => Promise.reject(new Error("offline"))), day: vi.fn() };
    const service = new ClickService(store, notifier(), null, HOOKS, 10, quiet);
    await expect(service.handle(at("2026-12-03T15:00:00Z", { hook: "ofertas" }), {})).resolves.toBeUndefined();
    expect(quiet.error).toHaveBeenCalled();
  });

  it("formatAlert sem cliques por anuncio nao quebra", () => {
    expect(formatAlert(10, { day: "2026-12-03", total: 0, byContent: {}, byHook: {} })).toContain("Top anúncio: -.");
  });
});

describe("resumo diario", () => {
  it("manda os cliques de ontem por utm_content, do maior pro menor", async () => {
    const n = notifier();
    const store = new MemoryClickStore();
    const service = new ClickService(store, n, null, HOOKS, 1000, quiet);
    for (const [code, times] of [["AD09", 2], ["AD11_video", 3]] as const) {
      for (let i = 0; i < times; i++) await service.handle(at("2026-12-02T18:00:00Z", { hook: "ofertas", utm_content: code }), {});
    }
    await service.handle(at("2026-12-02T18:00:00Z", { hook: "principal" }), {});
    await service.handle(at("2026-12-03T11:00:00Z", { hook: "principal" }), {}); // hoje: fora do resumo

    const r = await service.sendDailySummary(new Date("2026-12-03T12:00:00Z"));
    expect(r).toEqual({ day: "2026-12-02", total: 6, sent: true });
    expect(n.sent[0]).toBe(
      [`📊 *${SITE.name}: resumo de ontem (02/12)*`, "", "*6 cliques* no botão do WhatsApp", "", "*Por anúncio (utm_content):*", "• AD11_video: 3", "• AD09: 2", "• principal: 1"].join("\n"),
    );
  });

  it("dia sem clique tambem avisa", () => {
    expect(formatDailySummary({ day: "2026-12-02", total: 0, byContent: {}, byHook: {} })).toContain("Nenhum clique");
  });

  it("destinatarios vem do NOTIFY_RECIPIENTS (virgula)", () => {
    expect(readServerConfig({ WHATSMIAU_API_KEY: "k", WHATSMIAU_INSTANCE: "i", NOTIFY_RECIPIENTS: "123@g.us, 5511999999999" }).whatsmiau?.recipients).toEqual(["123@g.us", "5511999999999"]);
    expect(readServerConfig({ WHATSMIAU_API_KEY: "k", WHATSMIAU_INSTANCE: "i" }).missingWhatsmiau).toEqual(["NOTIFY_RECIPIENTS"]);
  });

  it("cron so com CRON_SECRET", () => {
    expect(readServerConfig({}).cronSecret).toBeNull();
    expect(readServerConfig({ CRON_SECRET: " s3 " }).cronSecret).toBe("s3");
  });
});
