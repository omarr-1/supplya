import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";
import { isPaidActive } from "@/lib/subscriptions";
import { PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { activateRequestedPlanAction, declinePlanRequestAction, setPlanAction } from "@/app/actions/admin";

export const metadata = { title: "Subscriptions — Admin" };

export default async function AdminSubscriptions() {
  const [requests, subs, plans] = await Promise.all([
    db.subscription.findMany({ where: { requestedPlanId: { not: null } }, orderBy: { requestedAt: "asc" }, include: { supplier: { include: { owner: true } }, requestedPlan: true, plan: true } }),
    db.subscription.findMany({ orderBy: [{ plan: { sortOrder: "desc" } }, { currentPeriodEnd: "asc" }], include: { supplier: { select: { id: true, name: true } }, plan: true } }),
    db.plan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Subscriptions" description="Suppliers request plans in their dashboard. Send an invoice, and activate the plan once the bank transfer is received." />
      <section>
        <h2 className="mb-3 font-semibold">Pending plan requests ({requests.length})</h2>
        {requests.length === 0 ? (
          <p className="card hatch p-6 text-sm text-ink-500">No pending requests.</p>
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Supplier</th><th>Current</th><th>Requested</th><th>Amount due</th><th>Requested on</th><th /></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><Link href={`/admin/suppliers/${r.supplierId}`} className="font-medium hover:underline">{r.supplier.name}</Link><p className="text-xs text-ink-500">{r.supplier.owner.email}</p></td>
                    <td>{r.plan.name}</td>
                    <td className="font-medium">{r.requestedPlan!.name} · {r.requestedCycle?.toLowerCase()}</td>
                    <td className="font-mono">EGP {formatNumber(r.requestedCycle === "YEARLY" ? r.requestedPlan!.priceYearly : r.requestedPlan!.priceMonthly)}</td>
                    <td className="text-ink-500">{formatDate(r.requestedAt)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <form action={activateRequestedPlanAction}><input type="hidden" name="subscriptionId" value={r.id} /><ConfirmButton className="btn-primary btn-sm" message={`Payment received from ${r.supplier.name}? Activate ${r.requestedPlan!.name}.`}>Mark paid & activate</ConfirmButton></form>
                        <form action={declinePlanRequestAction}><input type="hidden" name="subscriptionId" value={r.id} /><SubmitButton className="btn-ghost btn-sm">Decline</SubmitButton></form>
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
        <h2 className="mb-3 font-semibold">All subscriptions</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Supplier</th><th>Plan</th><th>State</th><th>Period ends</th><th>Change plan</th></tr></thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/admin/suppliers/${s.supplier.id}`} className="hover:underline">{s.supplier.name}</Link></td>
                  <td>{s.plan.name}{s.plan.code !== "FREE" && <span className="text-xs text-ink-500"> · {s.billingCycle.toLowerCase()}</span>}</td>
                  <td>{s.plan.code === "FREE" ? <span className="text-ink-500">free</span> : isPaidActive({ ...s, plan: s.plan }) ? <span className="tag bg-ok-100 text-ok">active</span> : <span className="tag bg-ink-100 text-ink-600">lapsed</span>}</td>
                  <td className="text-ink-500">{formatDate(s.currentPeriodEnd)}</td>
                  <td>
                    <form action={setPlanAction} className="flex gap-1">
                      <input type="hidden" name="subscriptionId" value={s.id} />
                      <select name="plan" defaultValue={s.plan.code} className="input w-auto py-1 text-xs" aria-label="Plan">{plans.map((p) => <option key={p.id} value={p.code}>{p.name}</option>)}</select>
                      <select name="cycle" defaultValue={s.billingCycle} className="input w-auto py-1 text-xs" aria-label="Billing cycle"><option value="MONTHLY">Monthly</option><option value="YEARLY">Yearly</option></select>
                      <SubmitButton className="btn-outline btn-sm">Apply</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-500">Applying a paid plan starts a new period from today. Paid plans fall back to Free automatically when the period ends.</p>
      </section>
    </>
  );
}
