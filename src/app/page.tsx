import { LandingPage } from "@/components/landing/landing-page";
import { defaultHook } from "@/content/hooks";
import { JsonLd } from "@/components/json-ld";
import { hookMetadata } from "@/lib/seo";

export const ensureStatic = "navigation";

export const metadata = hookMetadata(defaultHook(), { isVariant: false });

export default function Home() {
  const hook = defaultHook();
  return (
    <>
      <JsonLd hook={hook} />
      <LandingPage hook={hook} />
    </>
  );
}
