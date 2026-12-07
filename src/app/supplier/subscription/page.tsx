import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub, isPaidActive, planFeatures } from "@/lib/subscriptions";
import { Notice, PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { cancelPlanRequestAction, requestPlanAction } from "@/app/actions/supplier";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.plan") };
}

export default async function SubscriptionPage() {
  const { supplier } = await requireSupplier();
  const i = await getI18n();
  const { t, f, L, locale } = i;
  const plans = await db.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  const sub = supplier.subscription;
  const ent = entitlementsFromSub(sub);
  const paid = isPaidActive(sub);
  return (
    <>
      <PageHeader eyebrow={t("sd.plan")} title={t("sub.title")} description={t("sub.lede")} />
      <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-3">
        <div><p className="eyebrow">{t("sub.current")}</p><p className="mt-1 text-lg font-semibold">{locale === "ar" ? ent.planNameAr : ent.planName}</p></div>
        <div><p className="eyebrow">{t("sub.status")}</p><p className="mt-1 font-medium">{paid ? t("sub.active") : ent.planCode === "FREE" ? t("sub.free") : t("sub.lapsed")}</p></div>
        <div><p className="eyebrow">{t("sub.renews")}</p><p className="mt-1 font-medium">{sub?.currentPeriodEnd ? f.date(sub.currentPeriodEnd) : "—"}</p></div>
      </div>
      {sub?.requestedPlan && (
        <div className="mb-6">
          <Notice tone="warn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <strong>{t("sub.requested")}</strong> {t("sub.requestedB", { plan: L(sub.requestedPlan, "name"), cycle: i.tk(`cycle.${sub.requestedCycle}`) ?? "", date: f.date(sub.requestedAt) })}
              </span>
              <form action={cancelPlanRequestAction}><SubmitButton className="btn-outline btn-sm">{t("sub.cancelReq")}</SubmitButton></form>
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
                <h2 className="font-semibold">{L(p, "name")}</h2>
                {current && <span className="tag bg-ink-900 text-white">{t("sub.currentTag")}</span>}
              </div>
              <p className="mt-3"><span className="font-mono text-3xl font-semibold">{f.num(p.priceMonthly)}</span> <span className="text-sm text-ink-500">{t("pr.perMonth")}</span></p>
              {p.priceYearly > 0 && <p className="text-xs text-ink-500">{t("sub.billedYearly", { n: f.num(p.priceYearly) })}</p>}
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {planFeatures(p, locale).map((ft) => <li key={ft} className="flex gap-2"><Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent" />{ft}</li>)}
              </ul>
              <div className="mt-6">
                {current ? (
                  <p className="text-sm text-ink-500">{t("sub.onPlan")}</p>
                ) : p.code === "FREE" ? (
                  <form action={requestPlanAction}>
                    <input type="hidden" name="plan" value="FREE" />
                    <ConfirmButton className="btn-outline w-full" message={t("sub.switchFreeConfirm")}>{t("sub.switchFree")}</ConfirmButton>
                  </form>
                ) : (
                  <form action={requestPlanAction} className="space-y-2">
                    <input type="hidden" name="plan" value={p.code} />
                    <select name="cycle" className="input" aria-label={t("sub.cycleAria")} defaultValue="MONTHLY">
                      <option value="MONTHLY">{t("sub.monthly", { n: f.num(p.priceMonthly) })}</option>
                      <option value="YEARLY">{t("sub.yearly", { n: f.num(p.priceYearly) })}</option>
                    </select>
                    <SubmitButton className="btn-primary w-full" pendingText={t("sub.requesting")}>{t("sub.request", { name: L(p, "name") })}</SubmitButton>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-ink-500">{t("sub.note")}</p>
    </>
  );
}
