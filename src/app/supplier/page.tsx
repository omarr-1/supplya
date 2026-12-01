import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { supplierStats } from "@/lib/analytics";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { formatDate, formatNumber } from "@/lib/format";
import { PageHeader, Stat, StatusBadge } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { Icon } from "@/components/icons";

export const metadata = { title: "Supplier dashboard" };

export default async function SupplierOverview() {
  const { supplier } = await requireSupplier();
  const ent = entitlementsFromSub(supplier.subscription);
  const [listingCounts, rfqCount, responseCount, inquiryCount, recentRfqs, stats, listings] = await Promise.all([
    db.listing.groupBy({ by: ["status"], where: { supplierId: supplier.id }, _count: true }),
    db.rfqRecipient.count({ where: { supplierId: supplier.id } }),
    db.rfqResponse.count({ where: { supplierId: supplier.id } }),
    db.inquiry.count({ where: { supplierId: supplier.id } }),
    db.rfqRecipient.findMany({ where: { supplierId: supplier.id }, orderBy: { createdAt: "desc" }, take: 5, include: { rfq: true } }),
    supplierStats(supplier.id, 30),
    db.listing.findMany({ where: { supplierId: supplier.id, status: "APPROVED" }, select: { id: true, title: true, views: true } }),
  ]);
  const lc = Object.fromEntries(listingCounts.map((l) => [l.status, l._count]));
  const views30 = stats.series.reduce((a, d) => a + d.profile, 0);
  const listingViews30 = stats.series.reduce((a, d) => a + d.listings, 0);
  const max = Math.max(1, ...stats.series.map((d) => d.profile + d.listings));

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={supplier.name}
        description={<>Plan: <strong>{ent.planName}</strong> · Profile status: <StatusBadge status={supplier.status} />{supplier.verified && <> · <span className="text-ok">Verified</span></>}</>}
        actions={
          <>
            {supplier.status === "APPROVED" && <Link href={`/suppliers/${supplier.slug}`} className="btn-outline"><Icon name="eye" size={16} /> View public profile</Link>}
            <Link href="/supplier/listings/new" className="btn-primary"><Icon name="plus" size={16} /> New listing</Link>
          </>
        }
      />
      <div className="mb-6"><SupplierStatusNotice status={supplier.status} note={supplier.statusNote} slug={supplier.slug} /></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Live listings" value={formatNumber(lc.APPROVED ?? 0)} hint={`${lc.PENDING ?? 0} pending review · ${lc.DRAFT ?? 0} drafts`} />
        <Stat label="RFQs received" value={formatNumber(rfqCount)} hint={`${responseCount} quoted`} />
        <Stat label="Inquiries" value={formatNumber(inquiryCount)} />
        <Stat label="Profile views (all time)" value={formatNumber(supplier.profileViews)} />
      </div>

      <section className="card mt-8 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-semibold">Profile & listing views — last 30 days</h2>
            {ent.analytics && <p className="mt-1 text-sm text-ink-500"><span className="font-mono text-ink-900">{formatNumber(views30)}</span> profile views · <span className="font-mono text-ink-900">{formatNumber(listingViews30)}</span> listing views</p>}
          </div>
          {ent.analytics && (
            <div className="flex gap-4 text-xs text-ink-600">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-ink-900" />Profile</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 bg-signal" />Listings</span>
            </div>
          )}
        </div>
        {ent.analytics ? (
          <>
            <div className="mt-6 flex h-40 items-end gap-[3px]" role="img" aria-label={`Daily views chart: ${views30} profile views and ${listingViews30} listing views in 30 days`}>
              {stats.series.map((d) => (
                <div key={d.day} className="group relative flex flex-1 flex-col justify-end" title={`${d.day}: ${d.profile} profile, ${d.listings} listing views`}>
                  <div className="bg-signal" style={{ height: `${(d.listings / max) * 100}%` }} />
                  <div className="bg-ink-900" style={{ height: `${(d.profile / max) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-ink-400"><span>{formatDate(stats.series[0].day)}</span><span>Today</span></div>
            {listings.length > 0 && (
              <table className="table-base mt-8">
                <thead><tr><th>Listing</th><th className="text-right">Views (30 days)</th><th className="text-right">All time</th></tr></thead>
                <tbody>
                  {listings.sort((a, b) => (stats.perListing.get(b.id) || 0) - (stats.perListing.get(a.id) || 0)).map((l) => (
                    <tr key={l.id}><td>{l.title}</td><td className="text-right font-mono">{formatNumber(stats.perListing.get(l.id) || 0)}</td><td className="text-right font-mono">{formatNumber(l.views)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        ) : (
          <div className="hatch mt-6 rounded-md border border-dashed border-ink-300 p-8 text-center">
            <p className="font-medium">Detailed analytics are part of the Growth and Premium plans</p>
            <p className="mt-1 text-sm text-ink-500">See daily profile views, listing performance and what buyers look at.</p>
            <Link href="/supplier/subscription" className="btn-dark btn-sm mt-4">Compare plans</Link>
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Latest RFQs</h2>
          <Link href="/supplier/rfqs" className="btn-ghost btn-sm">All RFQs</Link>
        </div>
        {recentRfqs.length === 0 ? (
          <p className="card hatch p-6 text-sm text-ink-500">
            No RFQs yet. Buyers can send RFQs directly from your profile{ent.categoryLeads ? ", and you also receive RFQs posted in your industry." : ". Upgrade to receive every RFQ posted in your industry."}
          </p>
        ) : (
          <ul className="card divide-y divide-ink-100">
            {recentRfqs.map((r) => (
              <li key={r.id}>
                <Link href={`/supplier/rfqs/${r.rfqId}`} className="flex items-center justify-between gap-4 p-4 hover:bg-ink-50">
                  <div className="min-w-0">
                    <p className={`truncate text-sm ${r.viewedAt ? "" : "font-semibold"}`}>{r.rfq.title}</p>
                    <p className="text-xs text-ink-500">{formatNumber(r.rfq.quantity)} {r.rfq.unit} · {formatDate(r.createdAt)}{r.direct ? " · sent directly to you" : ""}</p>
                  </div>
                  {!r.viewedAt ? <span className="tag bg-signal text-white">New</span> : <StatusBadge status={r.rfq.status} />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
