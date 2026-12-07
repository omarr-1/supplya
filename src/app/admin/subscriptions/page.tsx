import Link from "next/link";
import { db } from "@/lib/db";
import { isPaidActive } from "@/lib/subscriptions";
import { PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { activateRequestedPlanAction, declinePlanRequestAction, setPlanAction } from "@/app/actions/admin";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.subscriptions") };
}

export default async function AdminSubscriptions() {
  const i = await getI18n();
  const { t, f, L } = i;
  const [requests, subs, plans] = await Promise.all([
    db.subscription.findMany({ where: { requestedPlanId: { not: null } }, orderBy: { requestedAt: "asc" }, include: { supplier: { include: { owner: true } }, requestedPlan: true, plan: true } }),
    db.subscription.findMany({ orderBy: [{ plan: { sortOrder: "desc" } }, { currentPeriodEnd: "asc" }], include: { supplier: { select: { id: true, name: true, nameAr: true } }, plan: true } }),
    db.plan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.subscriptions")} description={t("ad.subLede")} />
      <section>
        <h2 className="mb-3 font-semibold">{t("ad.subPending", { n: requests.length })}</h2>
        {requests.length === 0 ? (
          <p className="card hatch p-6 text-sm text-ink-500">{t("ad.subNone")}</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>{t("th.supplier")}</th><th>{t("th.current")}</th><th>{t("th.requested")}</th><th>{t("th.amount")}</th><th>{t("th.requestedOn")}</th><th /></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><Link href={`/admin/suppliers/${r.supplierId}`} className="font-medium hover:underline">{L(r.supplier, "name")}</Link><p className="text-xs text-ink-500">{r.supplier.owner.email}</p></td>
                    <td>{L(r.plan, "name")}</td>
                    <td className="font-medium">{L(r.requestedPlan!, "name")} · {i.tk(`cycle.${r.requestedCycle}`)}</td>
                    <td className="font-mono">{f.money(r.requestedCycle === "YEARLY" ? r.requestedPlan!.priceYearly : r.requestedPlan!.priceMonthly)}</td>
                    <td className="text-ink-500">{f.date(r.requestedAt)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <form action={activateRequestedPlanAction}><input type="hidden" name="subscriptionId" value={r.id} /><ConfirmButton className="btn-primary btn-sm" message={t("ad.subActivateConfirm", { n: L(r.supplier, "name"), plan: L(r.requestedPlan!, "name") })}>{t("ad.subActivate")}</ConfirmButton></form>
                        <form action={declinePlanRequestAction}><input type="hidden" name="subscriptionId" value={r.id} /><SubmitButton className="btn-ghost btn-sm">{t("ad.subDecline")}</SubmitButton></form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="mt-10">
        <h2 className="mb-3 font-semibold">{t("ad.subAll")}</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.supplier")}</th><th>{t("th.plan")}</th><th>{t("th.state")}</th><th>{t("th.periodEnds")}</th><th>{t("th.changePlan")}</th></tr></thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/admin/suppliers/${s.supplier.id}`} className="hover:underline">{L(s.supplier, "name")}</Link></td>
                  <td>{L(s.plan, "name")}{s.plan.code !== "FREE" && <span className="text-xs text-ink-500"> · {i.tk(`cycle.${s.billingCycle}`)}</span>}</td>
                  <td>{s.plan.code === "FREE" ? <span className="text-ink-500">{t("ad.subFree")}</span> : isPaidActive({ ...s, plan: s.plan }) ? <span className="tag bg-ok-100 text-ok">{t("ad.subActive")}</span> : <span className="tag bg-ink-100 text-ink-600">{t("ad.subLapsed")}</span>}</td>
                  <td className="text-ink-500">{f.date(s.currentPeriodEnd)}</td>
                  <td>
                    <form action={setPlanAction} className="flex gap-1">
                      <input type="hidden" name="subscriptionId" value={s.id} />
                      <select name="plan" defaultValue={s.plan.code} className="input w-auto py-1 text-xs" aria-label={t("ad.planAria")}>{plans.map((p) => <option key={p.id} value={p.code}>{L(p, "name")}</option>)}</select>
                      <select name="cycle" defaultValue={s.billingCycle} className="input w-auto py-1 text-xs" aria-label={t("sub.cycleAria")}><option value="MONTHLY">{t("cycle.MONTHLY")}</option><option value="YEARLY">{t("cycle.YEARLY")}</option></select>
                      <SubmitButton className="btn-outline btn-sm">{t("ad.apply")}</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-500">{t("ad.subNote")}</p>
      </section>
    </>
  );
}
