// Clique no botao do WhatsApp: validacao do que o navegador manda, horario de Brasilia, aparelho e
// os textos dos avisos no grupo. Funcoes puras (testadas em tests/clicks.test.ts).

import { SITE } from "@/content/site";
import { adCode } from "@/lib/whatsapp";

export type Click = {
  /** Dia em Brasilia (2026-12-03): chave das contagens diarias. */
  day: string;
  /** Instante do clique (ISO, UTC). */
  at: string;
  /** Data e hora em Brasilia, para ler direto no banco (03/12/2026 14:05:09). */
  atBrt: string;
  hook: string;
  /** utm_content ou, sem ele, o hook: o mesmo codigo que vai na mensagem do WhatsApp. */
  code: string;
  utm_source: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  device: "celular" | "computador";
  os: string;
  /** Qual botao: topo, cabecalho, final, barra_fixa. */
  origem: string;
  /** So para montar o fbc da Conversions API; nao vai para o banco. */
  fbclid?: string;
};

export type ClickInput = {
  hook?: unknown;
  eventId?: unknown;
  origem?: unknown;
  utm_source?: unknown;
  utm_campaign?: unknown;
  utm_content?: unknown;
  fbclid?: unknown;
};

const TZ = "America/Sao_Paulo";
const DAY_MS = 24 * 60 * 60 * 1000;

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
  return v || null;
}

/** Dia em Brasilia no formato AAAA-MM-DD (en-CA ja formata assim). */
export function brtDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Dia de ontem em Brasilia (o Brasil nao tem horario de verao desde 2019). */
export function brtYesterday(now: Date): string {
  return brtDay(new Date(now.getTime() - DAY_MS));
}

export function brtDateTime(date: Date): string {
  return date.toLocaleString("pt-BR", { timeZone: TZ, dateStyle: "short", timeStyle: "medium" });
}

/** "2026-12-02" -> "02/12" */
export function shortDay(day: string): string {
  const [, m, d] = day.split("-");
  return `${d}/${m}`;
}

export function deviceFrom(userAgent: string | null | undefined): { device: Click["device"]; os: string } {
  const ua = userAgent ?? "";
  const os = /iPhone|iPad|iPod/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "Mac"
          : /Linux|CrOS/.test(ua)
            ? "Linux"
            : "outro";
  const mobile = /Mobile|Android|iPhone|iPad|iPod/.test(ua);
  return { device: mobile ? "celular" : "computador", os };
}

/** Monta o clique a partir do corpo; null se o hook nao existe (robo ou chamada solta). */
export function parseClick(body: unknown, userAgent: string | null | undefined, knownHooks: ReadonlySet<string>, now = new Date()): Click | null {
  const input = (body && typeof body === "object" ? body : {}) as ClickInput;
  const hook = text(input.hook, 60);
  if (!hook || !knownHooks.has(hook)) return null;
  const utm_content = text(input.utm_content, 100);
  const fbclid = text(input.fbclid, 300) ?? undefined;
  return {
    day: brtDay(now),
    at: now.toISOString(),
    atBrt: brtDateTime(now),
    hook,
    code: adCode(utm_content, hook),
    utm_source: text(input.utm_source, 100),
    utm_campaign: text(input.utm_campaign, 100),
    utm_content,
    ...deviceFrom(userAgent),
    origem: text(input.origem, 30)?.replace(/[^\w-]/g, "") || "botao",
    ...(fbclid ? { fbclid } : {}),
  };
}

/** Contagem de um dia: total, por codigo de anuncio (utm_content ou hook) e por hook. */
export type DayStats = { day: string; total: number; byContent: Record<string, number>; byHook: Record<string, number> };

export function emptyDay(day: string): DayStats {
  return { day, total: 0, byContent: {}, byHook: {} };
}

export function addClick(stats: DayStats, click: Click): DayStats {
  return {
    day: stats.day,
    total: stats.total + 1,
    byContent: { ...stats.byContent, [click.code]: (stats.byContent[click.code] ?? 0) + 1 },
    byHook: { ...stats.byHook, [click.hook]: (stats.byHook[click.hook] ?? 0) + 1 },
  };
}

/** Do maior para o menor; empate em ordem alfabetica (resultado estavel). */
export function ranking(counts: Record<string, number>): [string, number][] {
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function formatAlert(every: number, today: DayStats): string {
  const top = ranking(today.byContent)[0]?.[0] ?? "-";
  return `🔔 ${SITE.name}: +${every} cliques no botão (total hoje: ${today.total}). Top anúncio: ${top}.`;
}

export function formatDailySummary(stats: DayStats): string {
  const head = `📊 *${SITE.name}: resumo de ontem (${shortDay(stats.day)})*`;
  if (!stats.total) return `${head}\n\nNenhum clique no botão do WhatsApp.`;
  const lines = ranking(stats.byContent).map(([code, n]) => `• ${code}: ${n}`);
  return [head, "", `*${stats.total} ${stats.total === 1 ? "clique" : "cliques"}* no botão do WhatsApp`, "", "*Por anúncio (utm_content):*", ...lines].join("\n");
}
