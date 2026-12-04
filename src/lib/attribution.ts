// Origem do visitante (UTMs, ids de clique, referrer). Guardada no sessionStorage na primeira visita
// para que o clique no WhatsApp leve a campanha certa mesmo depois de navegar pelo site.

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type Attribution = Partial<Record<UtmKey | "fbclid" | "gclid" | "referrer", string>>;

export const ATTRIBUTION_STORAGE_KEY = "snz:attribution";

const KEYS = [...UTM_KEYS, "fbclid", "gclid"] as const;
const MAX = 200;

export function readAttributionFromUrl(search: string, referrer: string): Attribution {
  const params = new URLSearchParams(search);
  const out: Attribution = {};
  for (const k of KEYS) {
    const v = params.get(k)?.trim();
    if (v) out[k] = v.slice(0, MAX);
  }
  if (referrer) out.referrer = referrer.slice(0, MAX);
  return out;
}

/** true se a URL veio de campanha (UTM ou id de clique de anuncio). */
export function hasCampaign(a: Attribution): boolean {
  return KEYS.some((k) => a[k]);
}

/**
 * Guarda a origem na primeira visita da sessao. So troca se a pessoa chegar de novo por outro
 * anuncio (URL com UTM); navegar pelo site sem UTM nunca apaga a campanha guardada.
 */
export function captureAttribution(): Attribution {
  try {
    const current = readAttributionFromUrl(location.search, document.referrer);
    const stored = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (stored && !hasCampaign(current)) return JSON.parse(stored) as Attribution;
    sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(current));
    return current;
  } catch {
    // storage bloqueado (modo privado antigo): usa so a URL atual
    return typeof location === "undefined" ? {} : readAttributionFromUrl(location.search, "");
  }
}
