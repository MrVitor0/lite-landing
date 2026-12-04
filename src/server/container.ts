// Monta as dependencias do servidor uma vez por processo (composicao fica aqui, nao nas rotas).

import "server-only";

import { HOOK_SLUGS } from "@/content/hooks";
import { ClickService } from "@/server/clicks/service";
import { FirestoreClickStore, MemoryClickStore, type ClickStore } from "@/server/clicks/store";
import { readServerConfig, type ServerConfig } from "@/server/config";
import { firestore } from "@/server/firebase";
import { MetaConversions } from "@/server/meta/capi";
import { WhatsMiauNotifier } from "@/server/notify/whatsmiau";
import { RateLimiter } from "@/server/rate-limit";

type Container = { config: ServerConfig; clicks: ClickService; limiter: RateLimiter };

let container: Container | null = null;

/** Firestore se configurado; senao memoria. Nunca lanca. */
function makeStore(config: ServerConfig): ClickStore {
  try {
    if (config.firebase) return new FirestoreClickStore(firestore(config.firebase));
    if (config.serverless) console.warn("[cliques] sem Firebase: contagem so em memoria (cada instancia conta a sua)");
  } catch (e) {
    console.error("[cliques] Firestore indisponivel, contando em memoria", e);
  }
  return new MemoryClickStore();
}

export function getContainer(): Container {
  if (container) return container;
  const config = readServerConfig();
  if (!config.metaCapi) console.warn("[cliques] Conversions API da Meta desligada: falta META_CAPI_TOKEN");
  if (!config.whatsmiau) console.warn(`[cliques] avisos no WhatsApp desligados; faltam: ${config.missingWhatsmiau.join(", ")}`);
  container = {
    config,
    clicks: new ClickService(
      makeStore(config),
      config.whatsmiau ? new WhatsMiauNotifier(config.whatsmiau) : null,
      config.metaCapi ? new MetaConversions(config.metaCapi) : null,
      HOOK_SLUGS,
      config.clickAlertEvery,
    ),
    limiter: new RateLimiter(config.rateLimit.max, config.rateLimit.windowMs),
  };
  return container;
}
