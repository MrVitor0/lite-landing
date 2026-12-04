// Caso de uso "clique no WhatsApp": grava o clique, avisa o grupo a cada N cliques e manda o Contact
// para a Meta (Conversions API). Roda depois da resposta; nenhuma falha chega ao visitante.
// Uma vez por dia (cron da Vercel, 9h de Brasilia) manda o resumo de ontem por utm_content.

import "server-only";

import { brtYesterday, formatAlert, formatDailySummary, parseClick, type Click } from "@/server/clicks/click";
import type { ClickStore } from "@/server/clicks/store";
import type { Conversions, RequestContext } from "@/server/meta/capi";
import type { Notifier } from "@/server/notify/whatsmiau";

export type Logger = Pick<Console, "info" | "warn" | "error">;

export class ClickService {
  constructor(
    private readonly store: ClickStore,
    private readonly notifier: Notifier | null,
    private readonly conversions: Conversions | null,
    private readonly knownHooks: ReadonlySet<string>,
    private readonly alertEvery: number,
    private readonly log: Logger = console,
  ) {}

  /** Valida o corpo; null = ignorado (hook desconhecido). */
  parse(body: unknown, userAgent: string | undefined, now = new Date()): Click | null {
    return parseClick(body, userAgent, this.knownHooks, now);
  }

  /** Grava, avisa e converte em paralelo. Nunca lanca. */
  async handle(click: Click, ctx: RequestContext): Promise<void> {
    await Promise.all([this.count(click), this.convert(click, ctx)]);
  }

  private async count(click: Click): Promise<void> {
    try {
      const { allTime, today } = await this.store.record(click);
      if (allTime % this.alertEvery !== 0) return;
      await this.send(formatAlert(this.alertEvery, today), "aviso de cliques");
    } catch (e) {
      // O clique ainda fica no log da funcao (busque por "[cliques]").
      this.log.error(`[cliques] nao gravou o clique ${JSON.stringify(click)}`, e);
    }
  }

  private async convert(click: Click, ctx: RequestContext): Promise<void> {
    if (!this.conversions) return;
    try {
      await this.conversions.contact(click, ctx);
    } catch (e) {
      this.log.warn("[cliques] Conversions API da Meta falhou (o pixel do navegador segue valendo)", e);
    }
  }

  /** Resumo dos cliques de ontem (dia de Brasilia), por utm_content. */
  async sendDailySummary(now = new Date()): Promise<{ day: string; total: number; sent: boolean }> {
    const stats = await this.store.day(brtYesterday(now));
    const sent = await this.send(formatDailySummary(stats), "resumo diario");
    return { day: stats.day, total: stats.total, sent };
  }

  private async send(text: string, what: string): Promise<boolean> {
    if (!this.notifier) {
      this.log.warn(`[cliques] ${what} sem WhatsMiau configurado:\n${text}`);
      return false;
    }
    const r = await this.notifier.send(text);
    if (r.failed.length) this.log.error(`[cliques] ${what} falhou`, r.failed);
    return r.sent > 0;
  }
}
