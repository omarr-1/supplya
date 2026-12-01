import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub, isPaidActive, planFeatures } from "@/lib/subscriptions";
import { formatDate, formatNumber } from "@/lib/format";
import { Notice, PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { cancelPlanRequestAction, requestPlanAction } from "@/app/actions/supplier";
import { Icon } from "@/components/icons";

export const metadata = { title: "Plan & billing" };

export default async function SubscriptionPage() {
  const { supplier } = await requireSupplier();
  const plans = await db.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  const sub = supplier.subscription;
  const ent = entitlementsFromSub(sub);
  const paid = isPaidActive(sub);
  return (
    <>
      <PageHeader eyebrow="Plan & billing" title="Your subscription" description="Supplya never takes a commission on your sales. Plans are flat monthly or yearly fees." />
      <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-3">
        <div><p className="eyebrow">Current plan</p><p className="mt-1 text-lg font-semibold">{ent.planName}</p></div>
        <div><p className="eyebrow">Status</p><p className="mt-1 font-medium">{paid ? "Active" : ent.planCode === "FREE" ? "Free plan" : "Lapsed"}</p></div>
        <div><p className="eyebrow">Renews / ends</p><p className="mt-1 font-medium">{sub?.currentPeriodEnd ? formatDate(sub.currentPeriodEnd) : "—"}</p></div>
      </div>
      {sub?.requestedPlan && (
        <div className="mb-6">
          <Notice tone="warn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <strong>Upgrade requested:</strong> {sub.requestedPlan.name} ({sub.requestedCycle?.toLowerCase()}) on {formatDate(sub.requestedAt)}. Our team will email an invoice; the plan activates once payment is confirmed.
              </span>
              <form action={cancelPlanRequestAction}><SubmitButton className="btn-outline btn-sm">Cancel request</SubmitButton></form>
            </div>
          </Notice>
        </div>
      )}
      <div className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 lg:grid-cols-3">
        {plans.map((p) => {
          const current = p.code === ent.planCode;
          return (
            <div key={p.id} className="flex flex-col bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{p.name}</h2>
                {current && <span className="tag bg-ink-900 text-white">Current</span>}
              </div>
              <p className="mt-3"><span className="font-mono text-3xl font-semibold">{formatNumber(p.priceMonthly)}</span> <span className="text-sm text-ink-500">EGP / month</span></p>
              {p.priceYearly > 0 && <p className="text-xs text-ink-500">EGP {formatNumber(p.priceYearly)} billed yearly</p>}
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {planFeatures(p).map((f) => <li key={f} className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-signal" />{f}</li>)}
              </ul>
              <div className="mt-6">
                {current ? (
                  <p className="text-sm text-ink-500">You&apos;re on this plan.</p>
                ) : p.code === "FREE" ? (
                  <form action={requestPlanAction}>
                    <input type="hidden" name="plan" value="FREE" />
                    <ConfirmButton className="btn-outline w-full" message="Switch to the Free plan now? Paid features and featured placement end immediately.">Switch to Free</ConfirmButton>
                  </form>
                ) : (
                  <form action={requestPlanAction} className="space-y-2">
                    <input type="hidden" name="plan" value={p.code} />
                    <select name="cycle" className="input" aria-label="Billing cycle" defaultValue="MONTHLY">
                      <option value="MONTHLY">Monthly — EGP {formatNumber(p.priceMonthly)}</option>
                      <option value="YEARLY">Yearly — EGP {formatNumber(p.priceYearly)}</option>
                    </select>
                    <SubmitButton className="btn-primary w-full" pendingText="Requesting…">Request {p.name}</SubmitButton>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-ink-500">Supplya does not process card payments in the app. After you request a plan, we send an invoice for bank transfer and activate the plan when payment arrives.</p>
    </>
  );
}
