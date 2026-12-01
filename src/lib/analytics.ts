import "server-only";
import { db } from "./db";

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Increment a view counter. Failures never break page rendering. */
export async function recordView(supplierId: string, listingId?: string) {
  try {
    const day = today();
    await db.$transaction([
      db.dailyStat.upsert({
        where: { supplierId_listingId_day: { supplierId, listingId: listingId ?? "", day } },
        create: { supplierId, listingId: listingId ?? "", day, views: 1 },
        update: { views: { increment: 1 } },
      }),
      listingId
        ? db.listing.update({ where: { id: listingId }, data: { views: { increment: 1 } } })
        : db.supplier.update({ where: { id: supplierId }, data: { profileViews: { increment: 1 } } }),
    ]);
  } catch (e) {
    console.error("recordView failed", e);
  }
}

export async function supplierStats(supplierId: string, days = 30) {
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const rows = await db.dailyStat.findMany({ where: { supplierId, day: { gte: since } } });
  const series: { day: string; profile: number; listings: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    series.push({ day, profile: 0, listings: 0 });
  }
  const idx = new Map(series.map((s, i) => [s.day, i]));
  const perListing = new Map<string, number>();
  for (const r of rows) {
    const i = idx.get(r.day);
    if (i === undefined) continue;
    if (r.listingId) {
      series[i].listings += r.views;
      perListing.set(r.listingId, (perListing.get(r.listingId) || 0) + r.views);
    } else series[i].profile += r.views;
  }
  return { series, perListing };
}
