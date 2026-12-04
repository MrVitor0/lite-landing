// Envio REAL de teste para o grupo. Nao roda no `pnpm test`; uso: pnpm notify:test
import { it, expect } from "vitest";

import { readServerConfig } from "@/server/config";
import { WhatsMiauNotifier } from "@/server/notify/whatsmiau";

it("manda um aviso de teste para o grupo", { timeout: 30_000 }, async () => {
  const config = readServerConfig();
  expect(config.missingWhatsmiau, "faltam variaveis no .env").toEqual([]);
  const r = await new WhatsMiauNotifier(config.whatsmiau!).send("🧪 Teste do aviso da Lite Landing, pode ignorar.");
  expect(r.failed).toEqual([]);
  expect(r.sent).toBe(config.whatsmiau!.recipients.length);
});
