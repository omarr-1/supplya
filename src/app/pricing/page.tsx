import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { planFeatures } from "@/lib/subscriptions";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("pr.metaTitle"), description: t("pr.lede"), alternates: { canonical: "/pricing" } };
}

export default async function PricingPage() {
  const { t, L, f, locale } = await getI18n();
  const plans = await db.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="container-page py-14">
      <div className="max-w-2xl">
        <p className="eyebrow">{t("pr.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("pr.title")}</h1>
        <p className="mt-4 text-ink-600">{t("pr.lede")}</p>
      </div>
      <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 lg:grid-cols-3">
        {plans.map((p) => {
          const highlight = p.code === "GROWTH";
          return (
            <div key={p.id} className={`flex flex-col bg-white p-8 ${highlight ? "lg:bg-ink-50" : ""}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{L(p, "name")}</h2>
                {highlight && <span className="tag bg-accent text-white">{t("pr.mostChosen")}</span>}
              </div>
              <p className="mt-4">
                <span className="font-mono text-4xl font-semibold tabular-nums">{f.num(p.priceMonthly)}</span>
                <span className="ms-1 text-sm text-ink-500">{t("pr.perMonth")}</span>
              </p>
              <p className="mt-1 text-xs text-ink-500">{p.priceYearly > 0 ? t("pr.orYear", { n: f.num(p.priceYearly) }) : t("pr.freeForever")}</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {planFeatures(p, locale).map((ft) => <li key={ft} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-accent" />{ft}</li>)}
              </ul>
              <Link href={p.code === "FREE" ? "/register?type=supplier" : "/supplier/subscription"} className={`${highlight ? "btn-primary" : "btn-outline"} mt-8`}>
                {p.code === "FREE" ? t("pr.createFree") : t("pr.choose", { name: L(p, "name") })}
              </Link>
            </div>
          );
        })}
      </div>
      <div className="mt-10 grid gap-6 text-sm text-ink-600 md:grid-cols-3">
        <p><span className="font-semibold text-ink-900">{t("pr.billingT")}</span> {t("pr.billingB")}</p>
        <p><span className="font-semibold text-ink-900">{t("pr.verifT")}</span> {t("pr.verifB")}</p>
        <p><span className="font-semibold text-ink-900">{t("pr.lockT")}</span> {t("pr.lockB")}</p>
      </div>
    </div>
  );
}
