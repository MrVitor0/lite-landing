// Todo hook precisa da sua imagem de compartilhamento, e producao nunca pode apontar para localhost.
import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HOOKS } from "@/content/hooks";
import { OFFER } from "@/content/site";
import { hookMetadata, ogImage } from "@/lib/seo";

describe("imagens de compartilhamento", () => {
  it.each(HOOKS.map((h) => [h.slug, h] as const))("%s tem imagem em public/og", (_slug, hook) => {
    const image = ogImage(hook);
    expect(existsSync(new URL(`../public${image.url}`, import.meta.url)), "rode: pnpm og").toBe(true);
    expect(hookMetadata(hook, { isVariant: true }).openGraph?.images).toEqual([image]);
  });
});

it("preco do schema.org igual ao exibido", () => {
  expect(`R$ ${OFFER.priceValue.replace(".", ",")}`).toBe(OFFER.price);
});

describe("SITE.url em producao", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["", "https://lite-landing.vercel.app"],
    ["http://localhost:3000", "https://lite-landing.vercel.app"],
    ["https://exemplo.com.br/", "https://exemplo.com.br"],
  ])("NEXT_PUBLIC_SITE_URL=%j vira %s", async (env, expected) => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", env);
    expect((await import("@/content/site")).SITE.url).toBe(expected);
  });
});
