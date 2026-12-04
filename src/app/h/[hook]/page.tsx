// Variacoes da landing por criativo: /h/<slug>. Geradas estaticamente a partir de src/content/hooks.ts.

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LandingPage } from "@/components/landing/landing-page";
import { DEFAULT_HOOK_SLUG, getHook, HOOKS } from "@/content/hooks";
import { hookMetadata } from "@/lib/seo";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return HOOKS.filter((h) => h.slug !== DEFAULT_HOOK_SLUG).map((h) => ({ hook: h.slug }));
}

export async function generateMetadata({ params }: PageProps<"/h/[hook]">): Promise<Metadata> {
  const hook = getHook((await params).hook);
  return hook ? hookMetadata(hook, { isVariant: true }) : {};
}

export default async function HookPage({ params }: PageProps<"/h/[hook]">) {
  const hook = getHook((await params).hook);
  if (!hook) notFound();
  return <LandingPage hook={hook} />;
}
