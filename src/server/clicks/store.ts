// Onde os cliques ficam. Firestore em producao; memoria quando nao ha Firebase (dev, testes).

import "server-only";

import { FieldValue, type Firestore } from "firebase-admin/firestore";

import { addClick, emptyDay, type Click, type DayStats } from "@/server/clicks/click";

/** Depois de gravar: total desde sempre (dispara o aviso a cada N) e a contagem do dia. */
export type ClickTally = { allTime: number; today: DayStats };

export interface ClickStore {
  record(click: Click): Promise<ClickTally>;
  day(day: string): Promise<DayStats>;
}

/** Uma instancia so; na Vercel cada funcao tem a sua (use o Firestore em producao). */
export class MemoryClickStore implements ClickStore {
  readonly clicks: Click[] = [];
  private allTime = 0;
  private readonly days = new Map<string, DayStats>();

  async record(click: Click): Promise<ClickTally> {
    this.clicks.push(click);
    this.allTime += 1;
    const today = addClick(this.days.get(click.day) ?? emptyDay(click.day), click);
    this.days.set(click.day, today);
    return { allTime: this.allTime, today };
  }

  async day(day: string): Promise<DayStats> {
    return this.days.get(day) ?? emptyDay(day);
  }
}

export const CLICKS_COLLECTION = "clicks";
export const STATS_COLLECTION = "click_stats";
const TOTAL_DOC = "total";

/**
 * clicks/<auto>          um documento por clique (data/hora BRT, hook, UTMs, aparelho)
 * click_stats/<AAAA-MM-DD> total do dia, por utm_content e por hook
 * click_stats/total      contador geral (o aviso sai a cada N)
 * Tudo numa transacao: dois cliques ao mesmo tempo nunca contam o mesmo numero.
 */
export class FirestoreClickStore implements ClickStore {
  constructor(private readonly db: Firestore) {}

  async record(click: Click): Promise<ClickTally> {
    const stats = this.db.collection(STATS_COLLECTION);
    const dayRef = stats.doc(click.day);
    const totalRef = stats.doc(TOTAL_DOC);
    const clickRef = this.db.collection(CLICKS_COLLECTION).doc();
    const saved: Omit<Click, "fbclid"> & { fbclid?: string } = { ...click };
    delete saved.fbclid;

    return this.db.runTransaction(async (tx) => {
      const [daySnap, totalSnap] = await Promise.all([tx.get(dayRef), tx.get(totalRef)]);
      const today = addClick(daySnap.exists ? toStats(click.day, daySnap.data()) : emptyDay(click.day), click);
      const allTime = (Number(totalSnap.data()?.count) || 0) + 1;
      tx.set(clickRef, { ...saved, savedAt: FieldValue.serverTimestamp() });
      tx.set(dayRef, { ...today, updatedAt: FieldValue.serverTimestamp() });
      tx.set(totalRef, { count: allTime, updatedAt: FieldValue.serverTimestamp() });
      return { allTime, today };
    });
  }

  async day(day: string): Promise<DayStats> {
    const snap = await this.db.collection(STATS_COLLECTION).doc(day).get();
    return snap.exists ? toStats(day, snap.data()) : emptyDay(day);
  }
}

function toStats(day: string, data: Record<string, unknown> | undefined): DayStats {
  return {
    day,
    total: Number(data?.total) || 0,
    byContent: (data?.byContent as Record<string, number>) ?? {},
    byHook: (data?.byHook as Record<string, number>) ?? {},
  };
}
