import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { supplierStats } from "@/lib/analytics";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { PageHeader, Stat, StatusBadge } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.title") };
}

export default async function SupplierOverview() {
  const { supplier } = await requireSupplier();
  const i = await getI18n();
  const { t, f, L } = i;
  const ent = entitlementsFromSub(supplier.subscription);
  const [listingCounts, rfqCount, responseCount, inquiryCount, recentRfqs, stats, listings] = await Promise.all([
    db.listing.groupBy({ by: ["status"], where: { supplierId: supplier.id }, _count: true }),
    db.rfqRecipient.count({ where: { supplierId: supplier.id } }),
    db.rfqResponse.count({ where: { supplierId: supplier.id } }),
    db.inquiry.count({ where: { supplierId: supplier.id } }),
    db.rfqRecipient.findMany({ where: { supplierId: supplier.id }, orderBy: { createdAt: "desc" }, take: 5, include: { rfq: true } }),
    supplierStats(supplier.id, 30),
    db.listing.findMany({ where: { supplierId: supplier.id, status: "APPROVED" }, select: { id: true, title: true, titleAr: true, views: true } }),
  ]);
  const lc = Object.fromEntries(listingCounts.map((l) => [l.status, l._count]));
  const views30 = stats.series.reduce((a, d) => a + d.profile, 0);
  const listingViews30 = stats.series.reduce((a, d) => a + d.listings, 0);
  const max = Math.max(1, ...stats.series.map((d) => d.profile + d.listings));
  const planName = i.locale === "ar" ? ent.planNameAr : ent.planName;

  return (
    <>
      <PageHeader
        eyebrow={t("sd.overview")}
        title={L(supplier, "name")}
        description={<span className="flex flex-wrap items-center gap-x-2 gap-y-1">{t("sd.planLine")} <strong>{planName}</strong> · {t("sd.statusLine")} <StatusBadge status={supplier.status} />{supplier.verified && <> · <span className="text-ok">{t("c.verified")}</span></>}</span>}
        actions={
          <>
            {supplier.status === "APPROVED" && <Link href={`/suppliers/${supplier.slug}`} className="btn-outline"><Icon name="eye" size={16} /> {t("sd.viewPublic")}</Link>}
            <Link href="/supplier/listings/new" className="btn-primary"><Icon name="plus" size={16} /> {t("sd.newListing")}</Link>
          </>
        }
      />
      <div className="mb-6"><SupplierStatusNotice status={supplier.status} note={supplier.statusNote} /></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label={t("sd.liveListings")} value={f.num(lc.APPROVED ?? 0)} hint={t("sd.liveHint", { n: lc.PENDING ?? 0, m: lc.DRAFT ?? 0 })} />
        <Stat label={t("sd.rfqsReceived")} value={f.num(rfqCount)} hint={t("sd.quoted", { n: responseCount })} />
        <Stat label={t("sd.inquiriesStat")} value={f.num(inquiryCount)} />
        <Stat label={t("sd.profileViews")} value={f.num(supplier.profileViews)} />
      </div>

      <section className="card mt-8 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-semibold">{t("sd.chartTitle")}</h2>
            {ent.analytics && <p className="mt-1 text-sm text-ink-500">{t("sd.chartSummary", { n: f.num(views30), m: f.num(listingViews30) })}</p>}
          </div>
          {ent.analytics && (
            <div className="flex gap-4 text-xs text-ink-600">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-ink-900" />{t("sd.legendProfile")}</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-accent" />{t("sd.legendListings")}</span>
            </div>
          )}
        </div>
        {ent.analytics ? (
          <>
            <div className="mt-6 flex h-40 items-end gap-[3px]" dir="ltr" role="img" aria-label={t("sd.chartAria", { n: views30, m: listingViews30 })}>
              {stats.series.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col justify-end" title={`${d.day}: ${d.profile} / ${d.listings}`}>
                  <div className="bg-accent" style={{ height: `${(d.listings / max) * 100}%` }} />
                  <div className="bg-ink-900" style={{ height: `${(d.profile / max) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-ink-400" dir="ltr"><span>{f.date(stats.series[0].day)}</span><span>{t("sd.today")}</span></div>
            {listings.length > 0 && (
              <table className="table-base mt-8">
                <thead><tr><th>{t("th.listing")}</th><th className="text-end">{t("th.views30")}</th><th className="text-end">{t("th.allTime")}</th></tr></thead>
                <tbody>
                  {listings.sort((a, b) => (stats.perListing.get(b.id) || 0) - (stats.perListing.get(a.id) || 0)).map((l) => (
                    <tr key={l.id}><td>{L(l, "title")}</td><td className="text-end font-mono">{f.num(stats.perListing.get(l.id) || 0)}</td><td className="text-end font-mono">{f.num(l.views)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        ) : (
          <div className="hatch mt-6 rounded-md border border-dashed border-ink-300 p-8 text-center">
            <p className="font-medium">{t("sd.analyticsLockedT")}</p>
            <p className="mt-1 text-sm text-ink-500">{t("sd.analyticsLockedB")}</p>
            <Link href="/supplier/subscription" className="btn-dark btn-sm mt-4">{t("sd.comparePlans")}</Link>
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{t("sd.latestRfqs")}</h2>
          <Link href="/supplier/rfqs" className="btn-ghost btn-sm">{t("sd.allRfqs")}</Link>
        </div>
        {recentRfqs.length === 0 ? (
          <p className="card hatch p-6 text-sm text-ink-500">{ent.categoryLeads ? t("sd.noRfqsLeads") : t("sd.noRfqsNoLeads")}</p>
        ) : (
          <ul className="card divide-y divide-ink-100">
            {recentRfqs.map((r) => (
              <li key={r.id}>
                <Link href={`/supplier/rfqs/${r.rfqId}`} className="flex items-center justify-between gap-4 p-4 hover:bg-ink-50">
                  <div className="min-w-0">
                    <p className={`truncate text-sm ${r.viewedAt ? "" : "font-semibold"}`} dir="auto">{r.rfq.title}</p>
                    <p className="text-xs text-ink-500">{f.num(r.rfq.quantity)} {f.unit(r.rfq.unit)} · {f.date(r.createdAt)}{r.direct ? ` · ${t("sd.sentDirect")}` : ""}</p>
                  </div>
                  {!r.viewedAt ? <span className="tag bg-accent text-white">{t("c.new")}</span> : <StatusBadge status={r.rfq.status} />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card mt-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-4">
          <Icon name="lifebuoy" size={28} className="shrink-0 text-accent" />
          <div>
            <p className="font-semibold">{t("sd.weakT")}</p>
            <p className="mt-1 text-sm text-ink-600">{t("sd.weakB")}</p>
          </div>
        </div>
        <Link href="/experts" className="btn-dark shrink-0">{t("sd.weakCta")}</Link>
      </section>
    </>
  );
}
