// Configuracao do servidor lida do ambiente, validada uma vez. Falha com mensagem clara.

import "server-only";

import { META_PIXEL_ID } from "@/lib/meta";
import type { FirebaseConfig } from "@/server/firebase";
import type { MetaCapiConfig } from "@/server/meta/capi";
import { parseRecipients, type WhatsMiauConfig } from "@/server/notify/whatsmiau";

const DEFAULT_WHATSMIAU_URL = "https://api.whatsmiau.dev/v2";
const DEFAULT_NOTIFY_TIMEOUT_MS = 8000;
const DEFAULT_CLICK_ALERT_EVERY = 10;

export type ServerConfig = {
  /** Firestore (conta de servico). null = cliques so em memoria (dev; na Vercel a contagem nao e confiavel). */
  firebase: FirebaseConfig | null;
  /** Vercel e afins: varias instancias, sem disco. */
  serverless: boolean;
  /** Conversions API da Meta. null = so o pixel do navegador. */
  metaCapi: MetaCapiConfig | null;
  /** null = avisos desligados (falta variavel ou destinatario); os cliques continuam contando. */
  whatsmiau: WhatsMiauConfig | null;
  missingWhatsmiau: string[];
  /** Aviso no grupo a cada N cliques (CLICK_ALERT_EVERY). */
  clickAlertEvery: number;
  /** Segredo do cron do resumo diario (a Vercel manda "Authorization: Bearer <CRON_SECRET>"). */
  cronSecret: string | null;
  rateLimit: { max: number; windowMs: number };
};

type Env = Record<string, string | undefined>;

function firebase(env: Env): FirebaseConfig | null {
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = env.FIREBASE_CLIENT_EMAIL?.trim();
  // Na Vercel a chave costuma vir com "\n" literal no lugar das quebras de linha.
  const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").replace(/^"|"$/g, "");
  return projectId && clientEmail && privateKey ? { projectId, clientEmail, privateKey } : null;
}

function int(value: string | undefined, fallback: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function readServerConfig(env: Env = process.env): ServerConfig {
  const recipients = parseRecipients(env.NOTIFY_RECIPIENTS);
  const required = {
    WHATSMIAU_API_KEY: env.WHATSMIAU_API_KEY,
    WHATSMIAU_INSTANCE: env.WHATSMIAU_INSTANCE,
    NOTIFY_RECIPIENTS: recipients.length ? "ok" : undefined,
  };
  const missing = Object.entries(required)
    .filter(([, v]) => !v)
    .map(([k]) => k);

  return {
    firebase: firebase(env),
    serverless: Boolean(env.VERCEL),
    metaCapi: env.META_CAPI_TOKEN?.trim() && META_PIXEL_ID
      ? {
          pixelId: META_PIXEL_ID,
          accessToken: env.META_CAPI_TOKEN.trim(),
          testEventCode: env.META_TEST_EVENT_CODE?.trim() || undefined,
          apiVersion: env.META_API_VERSION?.trim() || "v27.0",
          timeoutMs: 4000,
        }
      : null,
    whatsmiau: missing.length
      ? null
      : {
          baseUrl: env.WHATSMIAU_API_URL || DEFAULT_WHATSMIAU_URL,
          apiKey: env.WHATSMIAU_API_KEY!,
          instance: env.WHATSMIAU_INSTANCE!,
          recipients,
          timeoutMs: int(env.WHATSMIAU_TIMEOUT_MS, DEFAULT_NOTIFY_TIMEOUT_MS),
        },
    missingWhatsmiau: missing,
    clickAlertEvery: int(env.CLICK_ALERT_EVERY, DEFAULT_CLICK_ALERT_EVERY),
    cronSecret: env.CRON_SECRET?.trim() || null,
    rateLimit: { max: int(env.CLICKS_RATE_LIMIT_MAX, 20), windowMs: int(env.CLICKS_RATE_LIMIT_WINDOW_MS, 10 * 60_000) },
  };
}
