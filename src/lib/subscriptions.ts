import "server-only";
import { db } from "./db";
import type { Plan, Subscription } from "@prisma/client";

export type Entitlements = {
  planCode: string;
  planName: string;
  planNameAr: string;
  maxListings: number; // -1 = unlimited
  categoryLeads: boolean;
  analytics: boolean;
  gallery: boolean;
  searchBoost: number;
  featuredEligible: boolean;
};

const FREE_FALLBACK: Entitlements = {
  planCode: "FREE", planName: "Free", planNameAr: "المجانية", maxListings: 5, categoryLeads: false, analytics: false, gallery: false, searchBoost: 0, featuredEligible: false,
};

function fromPlan(p: Plan): Entitlements {
  return {
    planCode: p.code, planName: p.name, planNameAr: p.nameAr ?? p.name, maxListings: p.maxListings, categoryLeads: p.categoryLeads, analytics: p.analytics,
    gallery: p.gallery, searchBoost: p.searchBoost, featuredEligible: p.featuredEligible,
  };
}

/** A paid subscription only grants its features while ACTIVE and inside the current period. */
export function isPaidActive(sub: (Subscription & { plan: Plan }) | null | undefined) {
  if (!sub || sub.status !== "ACTIVE") return false;
  if (sub.plan.code === "FREE") return false;
  return !sub.currentPeriodEnd || sub.currentPeriodEnd.getTime() > Date.now();
}

export async function entitlementsFor(supplierId: string): Promise<Entitlements> {
  const sub = await db.subscription.findUnique({ where: { supplierId }, include: { plan: true } });
  if (sub && (isPaidActive(sub) || sub.plan.code === "FREE")) return fromPlan(sub.plan);
  const free = await db.plan.findUnique({ where: { code: "FREE" } });
  return free ? fromPlan(free) : FREE_FALLBACK;
}

export function entitlementsFromSub(sub: (Subscription & { plan: Plan }) | null | undefined, freePlan?: Plan | null): Entitlements {
  if (sub && (isPaidActive(sub) || sub.plan.code === "FREE")) return fromPlan(sub.plan);
  return freePlan ? fromPlan(freePlan) : FREE_FALLBACK;
}

/** Ids of suppliers whose paid plan currently allows featured placement. */
export async function featuredEligibleSupplierIds() {
  const subs = await db.subscription.findMany({
    where: { status: "ACTIVE", plan: { featuredEligible: true }, OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }] },
    select: { supplierId: true },
  });
  return subs.map((s) => s.supplierId);
}

export function planFeatures(p: Plan, locale: "en" | "ar" = "en"): string[] {
  const parse = (s: string) => {
    try {
      const v = JSON.parse(s);
      return Array.isArray(v) ? v.map(String) : [];
    } catch {
      return [];
    }
  };
  const ar = locale === "ar" ? parse(p.featuresAr) : [];
  return ar.length ? ar : parse(p.features);
}
