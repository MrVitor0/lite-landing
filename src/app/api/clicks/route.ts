// POST /api/clicks — registra o clique no botao do WhatsApp. Responde na hora; gravar, avisar o grupo e
// mandar o Contact para a Meta acontecem depois da resposta (after), sem segurar o visitante.

import { after } from "next/server";

import { cleanEventId } from "@/lib/meta";
import { getContainer } from "@/server/container";
import type { RequestContext } from "@/server/meta/capi";

const MAX_BODY_BYTES = 2048;

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

function cookie(req: Request, name: string): string | undefined {
  const m = req.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]).slice(0, 300) : undefined;
}

/** O que a Conversions API da Meta usa para casar o clique com quem viu o anuncio. */
function requestContext(req: Request, body: unknown): RequestContext {
  const ip = clientIp(req);
  return {
    eventId: cleanEventId((body as { eventId?: unknown } | null)?.eventId),
    ip: ip === "local" ? undefined : ip,
    userAgent: req.headers.get("user-agent")?.slice(0, 500) || undefined,
    url: req.headers.get("referer")?.slice(0, 500) || undefined,
    fbp: cookie(req, "_fbp"),
    fbc: cookie(req, "_fbc"),
  };
}

const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const { clicks, limiter } = getContainer();

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  // Robo ou clique repetido demais: responde igual, mas nao conta.
  if (!limiter.allow(clientIp(req))) return done();
  const ctx = requestContext(req, body);
  const click = clicks.parse(body, ctx.userAgent);
  if (!click) return done();

  after(() => clicks.handle(click, ctx));
  return done();
}
