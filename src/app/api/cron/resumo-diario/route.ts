// GET /api/cron/resumo-diario — chamado pelo cron da Vercel (vercel.json) todo dia as 12:00 UTC = 9h de
// Brasilia. Manda no grupo os cliques de ontem por utm_content. Protegido pelo CRON_SECRET: a Vercel
// envia "Authorization: Bearer <CRON_SECRET>" sozinha quando a variavel existe no projeto.

import { getContainer } from "@/server/container";

export async function GET(req: Request) {
  const { clicks, config } = getContainer();
  if (!config.cronSecret || req.headers.get("authorization") !== `Bearer ${config.cronSecret}`) {
    return Response.json({ error: "nao autorizado" }, { status: 401 });
  }
  try {
    return Response.json(await clicks.sendDailySummary());
  } catch (e) {
    console.error("[cliques] resumo diario falhou", e);
    return Response.json({ error: "falhou" }, { status: 500 });
  }
}
