import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";
import { PageHeader, Stat } from "@/components/ui";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const since30 = new Date(Date.now() - 30 * 86400000);
  const [suppliers, approved, verified, pendingS, listings, pendingL, buyers, rfqs30, responses30, inquiries30, plans, logs] = await Promise.all([
    db.supplier.count(),
    db.supplier.count({ where: { status: "APPROVED" } }),
    db.supplier.count({ where: { verified: true } }),
    db.supplier.count({ where: { status: "PENDING" } }),
    db.listing.count({ where: { status: "APPROVED" } }),
    db.listing.count({ where: { status: "PENDING" } }),
    db.user.count({ where: { role: "BUYER" } }),
    db.rfq.count({ where: { createdAt: { gte: since30 } } }),
    db.rfqResponse.count({ where: { createdAt: { gte: since30 } } }),
    db.inquiry.count({ where: { createdAt: { gte: since30 } } }),
    db.subscription.groupBy({ by: ["planId"], _count: true, where: { status: "ACTIVE" } }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { actor: { select: { name: true } } } }),
  ]);
  const planRows = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  const byPlan = new Map(plans.map((p) => [p.planId, p._count]));
  const mrr = planRows.reduce((a, p) => a + p.priceMonthly * (byPlan.get(p.id) || 0), 0);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Marketplace overview" />
      {(pendingS > 0 || pendingL > 0) && (
        <div className="mb-6 flex flex-wrap gap-3">
          {pendingS > 0 && <Link href="/admin/suppliers?status=PENDING" className="btn-dark btn-sm">{pendingS} supplier{pendingS > 1 ? "s" : ""} awaiting review</Link>}
          {pendingL > 0 && <Link href="/admin/listings" className="btn-dark btn-sm">{pendingL} listing{pendingL > 1 ? "s" : ""} awaiting moderation</Link>}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Suppliers" value={formatNumber(suppliers)} hint={`${approved} approved · ${verified} verified`} />
        <Stat label="Live listings" value={formatNumber(listings)} hint={`${pendingL} pending`} />
        <Stat label="Buyers" value={formatNumber(buyers)} />
        <Stat label="Subscription run-rate" value={`EGP ${formatNumber(mrr)}`} hint="Monthly list price of active paid plans" />
        <Stat label="RFQs (30 days)" value={formatNumber(rfqs30)} />
        <Stat label="Quotes sent (30 days)" value={formatNumber(responses30)} />
        <Stat label="Inquiries (30 days)" value={formatNumber(inquiries30)} />
        <Stat label="Paid suppliers" value={formatNumber(planRows.filter((p) => p.code !== "FREE").reduce((a, p) => a + (byPlan.get(p.id) || 0), 0))} hint={planRows.map((p) => `${p.name} ${byPlan.get(p.id) || 0}`).join(" · ")} />
      </div>
      <section className="mt-10">
        <h2 className="mb-3 font-semibold">Recent admin activity</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap text-ink-500">{formatDate(l.createdAt)}</td>
                  <td>{l.actor?.name ?? "System"}</td>
                  <td className="font-mono text-xs">{l.action}</td>
                  <td className="text-ink-600">{l.detail ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
