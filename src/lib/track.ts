// Eventos da landing. Vao para o Himetrica e para os pixels de anuncio (Meta / Google), sem dado pessoal.
// Nada acontece sem configuracao. Limite do Himetrica: 10 eventos por minuto por visitante.
//
// Meta: PageView (no carregamento) e, no botao do WhatsApp, Contact
// (evento padrao, otimiza a campanha) + WhatsappClick (personalizado), com o mesmo eventID da
// Conversions API para a Meta contar um so.

type Props = Record<string, string | number | boolean | null | undefined>;

type Himetrica = { track(name: string, props?: Record<string, string | number | boolean>): void };
type Fbq = (cmd: "track" | "trackCustom", event: string, params?: Record<string, unknown>, options?: { eventID?: string }) => void;
type Gtag = (cmd: "event", event: string, params?: Record<string, unknown>) => void;

declare global {
  interface Window {
    himetrica?: Himetrica;
    fbq?: Fbq;
    gtag?: Gtag;
  }
}

/** id da tag do Himetrica (src/components/analytics.tsx); sem a tag (sem chave), nada e enfileirado. */
export const HIMETRICA_SCRIPT_ID = "himetrica";

/** Himetrica aceita so string/numero/booleano; vazios saem. */
function clean(props: Props): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === "") continue;
    out[k] = typeof v === "string" ? v.slice(0, 200) : v;
  }
  return out;
}

// O script do Himetrica carrega depois da pagina e nao tem fila propria: guardamos as chamadas
// feitas antes e entregamos na ordem assim que ele aparecer.
const MAX_QUEUE = 30;
const POLL_MS = 400;
const GIVE_UP_MS = 30_000;
const queue: ((h: Himetrica) => void)[] = [];
let poll = 0;

function flush(h: Himetrica) {
  for (const call of queue.splice(0)) {
    try {
      call(h);
    } catch {
      // metrica nunca pode quebrar a pagina
    }
  }
}

function withHimetrica(call: (h: Himetrica) => void) {
  if (typeof window === "undefined" || !document.getElementById(HIMETRICA_SCRIPT_ID)) return;
  if (queue.length < MAX_QUEUE) queue.push(call);
  if (window.himetrica) return flush(window.himetrica);
  if (poll) return;
  const started = Date.now();
  poll = window.setInterval(() => {
    if (window.himetrica) flush(window.himetrica);
    else if (Date.now() - started < GIVE_UP_MS) return;
    else queue.length = 0; // bloqueado (adblock) ou fora do ar: desiste
    window.clearInterval(poll);
    poll = 0;
  }, POLL_MS);
}

function safely(call: () => void) {
  try {
    call();
  } catch {
    // pixel com erro nunca pode impedir a pessoa de chegar no WhatsApp
  }
}

/**
 * Evento livre (Himetrica + evento personalizado na Meta + GA). Use para marcos, nunca por tecla:
 * o Himetrica aceita 10 eventos por minuto por visitante. Ex.: track("video_assistido", { video: "demo" }).
 * `meta`: nome do evento personalizado na Meta (omitido = nao vai para a Meta).
 */
export function track(event: string, props: Props = {}, { meta }: { meta?: string } = {}): void {
  if (typeof window === "undefined") return;
  const data = clean(props);
  withHimetrica((h) => h.track(event, data));
  if (meta) safely(() => window.fbq?.("trackCustom", meta, data));
  safely(() => window.gtag?.("event", event, data));
}

export type WhatsappClick = { hook: string; code: string; origem: string; eventId: string };

/** Clicou no botao do WhatsApp: Contact (padrao) + WhatsappClick (personalizado) na Meta. */
export function trackWhatsappClick({ hook, code, origem, eventId }: WhatsappClick): void {
  if (typeof window === "undefined") return;
  const params = { content_name: hook, content_category: code };
  safely(() => window.fbq?.("track", "Contact", params, { eventID: eventId }));
  safely(() => window.fbq?.("trackCustom", "WhatsappClick", params, { eventID: eventId }));
  safely(() => window.gtag?.("event", "contact", { hook, utm_content: code, origem }));
  withHimetrica((h) => h.track("whatsapp_clicado", clean({ hook, utm_content: code, origem })));
}
