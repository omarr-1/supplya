import Link from "next/link";
import { db } from "@/lib/db";
import { PageHeader, Stat } from "@/components/ui";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.title") };
}

export default async function AdminHome() {
  const { t, f, L } = await getI18n();
  const since30 = new Date(Date.now() - 30 * 86400000);
  const [suppliers, approved, verified, pendingS, listings, pendingL, buyers, rfqs30, responses30, inquiries30, plans, logs, experts, pendingE, help30, unrouted] = await Promise.all([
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
    db.expert.count({ where: { status: "APPROVED" } }),
    db.expert.count({ where: { status: "PENDING" } }),
    db.expertRequest.count({ where: { createdAt: { gte: since30 } } }),
    db.expertRequest.count({ where: { status: "NEW", expertId: null } }),
  ]);
  const planRows = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  const byPlan = new Map(plans.map((p) => [p.planId, p._count]));
  const mrr = planRows.reduce((a, p) => a + p.priceMonthly * (byPlan.get(p.id) || 0), 0);
  const alerts: [number, string, string][] = [
    [pendingS, t("ad.pendingSup", { n: pendingS }), "/admin/suppliers?status=PENDING"],
    [pendingL, t("ad.pendingList", { n: pendingL }), "/admin/listings"],
    [pendingE, t("ad.pendingExperts", { n: pendingE }), "/admin/experts?status=PENDING"],
    [unrouted, t("ad.unrouted", { n: unrouted }), "/admin/expert-requests"],
  ];
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.marketplace")} />
      {alerts.some(([n]) => n > 0) && (
        <div className="mb-6 flex flex-wrap gap-3">
          {alerts.filter(([n]) => n > 0).map(([, label, href]) => <Link key={href} href={href} className="btn-dark btn-sm">{label}</Link>)}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label={t("ad.sSuppliers")} value={f.num(suppliers)} hint={t("ad.sSuppliersHint", { n: approved, m: verified })} />
        <Stat label={t("ad.sLive")} value={f.num(listings)} hint={t("ad.sPending", { n: pendingL })} />
        <Stat label={t("ad.sBuyers")} value={f.num(buyers)} />
        <Stat label={t("ad.sRunRate")} value={f.money(mrr)} hint={t("ad.sRunRateHint")} />
        <Stat label={t("ad.sRfqs")} value={f.num(rfqs30)} />
        <Stat label={t("ad.sQuotes")} value={f.num(responses30)} />
        <Stat label={t("ad.sInq")} value={f.num(inquiries30)} />
        <Stat label={t("ad.sPaid")} value={f.num(planRows.filter((p) => p.code !== "FREE").reduce((a, p) => a + (byPlan.get(p.id) || 0), 0))} hint={planRows.map((p) => `${L(p, "name")} ${byPlan.get(p.id) || 0}`).join(" · ")} />
        <Stat label={t("ad.sExperts")} value={f.num(experts)} hint={t("ad.sPending", { n: pendingE })} />
        <Stat label={t("ad.sExpertReq")} value={f.num(help30)} />
      </div>
      <section className="mt-10">
        <h2 className="mb-3 font-semibold">{t("ad.activity")}</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.when")}</th><th>{t("th.who")}</th><th>{t("th.action")}</th><th>{t("th.detail")}</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap text-ink-500">{f.date(l.createdAt)}</td>
                  <td>{l.actor?.name ?? t("ad.system")}</td>
                  <td className="font-mono text-xs" dir="ltr">{l.action}</td>
                  <td className="text-ink-600" dir="auto">{l.detail ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
