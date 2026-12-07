import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { PAGE_SIZE } from "./constants";

const isPostgres = (process.env.DATABASE_URL || "").startsWith("postgres");

/** Case-insensitive contains (SQLite LIKE is already case-insensitive for ASCII; Postgres needs mode). */
export function ci(q: string): Prisma.StringFilter {
  return (isPostgres ? { contains: q, mode: "insensitive" } : { contains: q }) as unknown as Prisma.StringFilter;
}

/** Visibility rule: only approved suppliers with an active owner account are public. */
export const publicSupplierWhere: Prisma.SupplierWhereInput = { status: "APPROVED", owner: { status: "ACTIVE" } };
/** Visibility rule: only approved listings of public suppliers are public. */
export const publicListingWhere: Prisma.ListingWhereInput = { status: "APPROVED", supplier: publicSupplierWhere };

const activePaidPlan = (field: "featuredEligible" | "gallery"): Prisma.SupplierWhereInput => ({
  subscription: { status: "ACTIVE", plan: { [field]: true }, OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }] },
});

/** Paid plans lapse back to Free once their period ends. Cheap; called from high-traffic entry points. */
export async function expireLapsedSubscriptions() {
  const free = await db.plan.findUnique({ where: { code: "FREE" } });
  if (!free) return;
  await db.subscription.updateMany({
    where: { planId: { not: free.id }, currentPeriodEnd: { lt: new Date() } },
    data: { planId: free.id, currentPeriodEnd: null, status: "ACTIVE" },
  });
}

export const supplierCardSelect = {
  id: true, slug: true, name: true, nameAr: true, tagline: true, taglineAr: true, logoUrl: true, coverUrl: true, brandColor: true, governorate: true, city: true,
  verified: true, supplierType: true, yearEstablished: true, productsSummary: true, moq: true, moqUnit: true, createdAt: true,
  industry: { select: { name: true, nameAr: true, icon: true, slug: true } },
  subscription: { select: { status: true, currentPeriodEnd: true, plan: { select: { code: true, featuredEligible: true } } } },
  _count: { select: { listings: { where: { status: "APPROVED" } } } },
} satisfies Prisma.SupplierSelect;

export const listingCardSelect = {
  id: true, slug: true, title: true, titleAr: true, type: true, priceOnRequest: true, priceMin: true, priceMax: true, currency: true, priceUnit: true, moq: true, moqUnit: true,
  images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
  category: { select: { icon: true, name: true, nameAr: true, slug: true } },
  supplier: { select: { name: true, nameAr: true, slug: true, governorate: true, verified: true } },
} satisfies Prisma.ListingSelect;

export function isPremium(s: { subscription: { status: string; currentPeriodEnd: Date | null; plan: { code: string } } | null }) {
  const sub = s.subscription;
  return !!sub && sub.status === "ACTIVE" && sub.plan.code === "PREMIUM" && (!sub.currentPeriodEnd || sub.currentPeriodEnd > new Date());
}

export type SupplierFilters = { q?: string; industry?: string; gov?: string; type?: string; verified?: string; moq?: string; sort?: string; page?: number };

export async function searchSuppliers(f: SupplierFilters) {
  const and: Prisma.SupplierWhereInput[] = [publicSupplierWhere];
  if (f.q) {
    const terms = f.q.trim().split(/\s+/).slice(0, 6);
    for (const t of terms) {
      and.push({ OR: [{ name: ci(t) }, { nameAr: ci(t) }, { tagline: ci(t) }, { taglineAr: ci(t) }, { description: ci(t) }, { descriptionAr: ci(t) }, { productsSummary: ci(t) }, { capabilities: ci(t) }, { city: ci(t) }, { listings: { some: { status: "APPROVED", OR: [{ title: ci(t) }, { titleAr: ci(t) }] } } }] });
    }
  }
  if (f.industry) and.push({ industry: { slug: f.industry } });
  if (f.gov) and.push({ governorate: f.gov });
  if (f.type) and.push({ supplierType: f.type });
  if (f.verified === "1") and.push({ verified: true });
  if (f.moq && Number(f.moq) > 0) and.push({ OR: [{ moq: null }, { moq: { lte: Number(f.moq) } }] });
  const where: Prisma.SupplierWhereInput = { AND: and };
  const orderBy: Prisma.SupplierOrderByWithRelationInput[] =
    f.sort === "newest" ? [{ createdAt: "desc" }] :
    f.sort === "name" ? [{ name: "asc" }] :
    [{ subscription: { plan: { searchBoost: "desc" } } }, { verified: "desc" }, { profileViews: "desc" }, { createdAt: "desc" }];
  const page = Math.max(1, f.page || 1);
  const [total, items] = await Promise.all([
    db.supplier.count({ where }),
    db.supplier.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: supplierCardSelect }),
  ]);
  return { total, items, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type ListingFilters = { q?: string; category?: string; gov?: string; type?: string; verified?: string; moq?: string; price?: string; sort?: string; page?: number };

export async function searchListings(f: ListingFilters) {
  const and: Prisma.ListingWhereInput[] = [publicListingWhere];
  if (f.q) {
    for (const t of f.q.trim().split(/\s+/).slice(0, 6)) {
      and.push({ OR: [{ title: ci(t) }, { titleAr: ci(t) }, { description: ci(t) }, { descriptionAr: ci(t) }, { capabilities: ci(t) }, { specs: ci(t) }, { supplier: { name: ci(t) } }, { supplier: { nameAr: ci(t) } }] });
    }
  }
  if (f.category) and.push({ category: { slug: f.category } });
  if (f.gov) and.push({ supplier: { governorate: f.gov } });
  if (f.type === "PRODUCT" || f.type === "SERVICE") and.push({ type: f.type });
  if (f.verified === "1") and.push({ supplier: { verified: true } });
  if (f.moq && Number(f.moq) > 0) and.push({ OR: [{ moq: null }, { moq: { lte: Number(f.moq) } }] });
  if (f.price === "listed") and.push({ priceOnRequest: false });
  const where: Prisma.ListingWhereInput = { AND: and };
  const orderBy: Prisma.ListingOrderByWithRelationInput[] =
    f.sort === "newest" ? [{ approvedAt: "desc" }, { createdAt: "desc" }] :
    f.sort === "price" ? [{ priceOnRequest: "asc" }, { priceMin: "asc" }] :
    [{ supplier: { subscription: { plan: { searchBoost: "desc" } } } }, { supplier: { verified: "desc" } }, { views: "desc" }, { createdAt: "desc" }];
  const page = Math.max(1, f.page || 1);
  const [total, items] = await Promise.all([
    db.listing.count({ where }),
    db.listing.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: listingCardSelect }),
  ]);
  return { total, items, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Featured suppliers: admin-flagged, unexpired, AND on a plan that allows featured placement. */
export async function featuredSuppliers(take = 6) {
  return db.supplier.findMany({
    where: { AND: [publicSupplierWhere, { featured: true, OR: [{ featuredUntil: null }, { featuredUntil: { gt: new Date() } }] }, activePaidPlan("featuredEligible")] },
    orderBy: [{ verified: "desc" }, { profileViews: "desc" }],
    take,
    select: supplierCardSelect,
  });
}

export async function activeCategories() {
  return db.category.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export function toCard<T extends { subscription: { status: string; currentPeriodEnd: Date | null; plan: { code: string } } | null }>(s: T) {
  return { ...s, premium: isPremium(s) };
}

// ---------- Experts ----------

/** Only approved experts with an active owner account are public. */
export const publicExpertWhere: Prisma.ExpertWhereInput = { status: "APPROVED", owner: { status: "ACTIVE" } };

export const expertCardSelect = {
  id: true, slug: true, name: true, headline: true, headlineAr: true, avatarUrl: true, specialties: true, governorate: true, yearsExperience: true,
  verified: true, rateType: true, rateMin: true, rateMax: true, freeConsultation: true, languages: true, createdAt: true,
} satisfies Prisma.ExpertSelect;

export type ExpertFilters = { q?: string; area?: string; gov?: string; lang?: string; verified?: string; free?: string; page?: number };

export async function searchExperts(f: ExpertFilters) {
  const and: Prisma.ExpertWhereInput[] = [publicExpertWhere];
  if (f.q) for (const t of f.q.trim().split(/\s+/).slice(0, 6)) and.push({ OR: [{ name: ci(t) }, { headline: ci(t) }, { headlineAr: ci(t) }, { bio: ci(t) }, { bioAr: ci(t) }, { industries: ci(t) }] });
  if (f.area) and.push({ specialties: ci(f.area) });
  if (f.gov) and.push({ governorate: f.gov });
  if (f.lang === "en" || f.lang === "ar") and.push({ languages: ci(f.lang) });
  if (f.verified === "1") and.push({ verified: true });
  if (f.free === "1") and.push({ freeConsultation: true });
  const where: Prisma.ExpertWhereInput = { AND: and };
  const page = Math.max(1, f.page || 1);
  const [total, items] = await Promise.all([
    db.expert.count({ where }),
    db.expert.findMany({ where, orderBy: [{ verified: "desc" }, { profileViews: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: expertCardSelect }),
  ]);
  return { total, items, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}
