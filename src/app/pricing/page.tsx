import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { planFeatures } from "@/lib/subscriptions";
import { formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Plans for manufacturers",
  description: "List your Egyptian factory on Supplya for free. Upgrade for industry-wide RFQ leads, analytics, a premium profile and featured placement. No commission on your sales.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const plans = await db.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div className="container-page py-14">
      <div className="max-w-2xl">
        <p className="eyebrow">For manufacturers</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Simple plans. Zero commission.</h1>
        <p className="mt-4 text-ink-600">
          You set your own prices and keep 100% of every order. Supplya charges a flat subscription for visibility and leads — never a percentage of your sales, and we never sit between you and your buyer.
        </p>
      </div>
      <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 lg:grid-cols-3">
        {plans.map((p) => {
          const highlight = p.code === "GROWTH";
          return (
            <div key={p.id} className={`flex flex-col bg-white p-8 ${highlight ? "lg:bg-ink-50" : ""}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{p.name}</h2>
                {highlight && <span className="tag bg-signal text-white">Most chosen</span>}
              </div>
              <p className="mt-4">
                <span className="font-mono text-4xl font-semibold tabular-nums">{p.priceMonthly === 0 ? "0" : formatNumber(p.priceMonthly)}</span>
                <span className="ml-1 text-sm text-ink-500">EGP / month</span>
              </p>
              <p className="mt-1 text-xs text-ink-500">{p.priceYearly > 0 ? `or EGP ${formatNumber(p.priceYearly)} / year (2 months free)` : "Free forever"}</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {planFeatures(p).map((f) => <li key={f} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-signal" />{f}</li>)}
              </ul>
              <Link href={p.code === "FREE" ? "/register?type=supplier" : "/supplier/subscription"} className={`${highlight ? "btn-primary" : "btn-outline"} mt-8`}>
                {p.code === "FREE" ? "Create free profile" : `Choose ${p.name}`}
              </Link>
            </div>
          );
        })}
      </div>
      <div className="mt-10 grid gap-6 text-sm text-ink-600 md:grid-cols-3">
        <p><span className="font-semibold text-ink-900">How billing works.</span> Choose a plan in your dashboard. Our team sends an invoice and activates the plan once payment is received by bank transfer.</p>
        <p><span className="font-semibold text-ink-900">Verification is free.</span> Every supplier can be verified, regardless of plan. Only Supplya staff can grant the badge.</p>
        <p><span className="font-semibold text-ink-900">No lock-in.</span> If a paid plan lapses, your profile and listings stay online on the Free plan.</p>
      </div>
    </div>
  );
}
