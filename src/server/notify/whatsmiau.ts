// Avisos no grupo da equipe via WhatsMiau (POST /message/sendText/:instance): a cada N cliques no
// botao do WhatsApp e o resumo diario.
// Docs: https://whatsmiau.dev/docs — header "apikey", corpo {number, text}; number recebe o ID do grupo (...@g.us).

import "server-only";

/**
 * Quem recebe os avisos: NOTIFY_RECIPIENTS, separados por virgula. Aceita ID de grupo (termina em
 * @g.us) ou numero com DDI+DDD. Para achar o ID do grupo: GET /group/fetchAllGroups/:instance
 * (o numero da instancia precisa estar no grupo). Vazio = avisos desligados.
 */
export function parseRecipients(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export type WhatsMiauConfig = {
  baseUrl: string;
  apiKey: string;
  instance: string;
  /** IDs de grupo (...@g.us) ou numeros com DDI+DDD. */
  recipients: readonly string[];
  timeoutMs: number;
};

export type Notifier = { send(text: string): Promise<NotifyResult> };
export type NotifyResult = { sent: number; failed: { number: string; error: string }[] };

type Fetch = typeof fetch;

export class WhatsMiauNotifier implements Notifier {
  constructor(
    private readonly config: WhatsMiauConfig,
    private readonly fetchImpl: Fetch = fetch,
  ) {}

  /** Manda o texto para todos os destinatarios (o grupo). Nunca lanca. */
  async send(text: string): Promise<NotifyResult> {
    const results = await Promise.all(this.config.recipients.map((n) => this.sendTo(n, text)));
    const failed = results.filter((r): r is { number: string; error: string } => r !== null);
    return { sent: results.length - failed.length, failed };
  }

  private async sendTo(number: string, text: string): Promise<{ number: string; error: string } | null> {
    const url = `${this.config.baseUrl.replace(/\/$/, "")}/message/sendText/${encodeURIComponent(this.config.instance)}`;
    try {
      const res = await this.fetchImpl(url, {
        method: "POST",
        headers: { apikey: this.config.apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({ number, text }),
        signal: AbortSignal.timeout(this.config.timeoutMs),
      });
      if (res.ok) return null;
      const body = (await res.text().catch(() => "")).slice(0, 200);
      return { number, error: `HTTP ${res.status} ${body}`.trim() };
    } catch (e) {
      return { number, error: e instanceof Error ? e.message : String(e) };
    }
  }
}
