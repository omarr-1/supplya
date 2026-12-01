import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/constants";
import { publicListingWhere, publicSupplierWhere } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [cats, suppliers, listings] = await Promise.all([
    db.category.findMany({ where: { active: true }, select: { slug: true, createdAt: true } }),
    db.supplier.findMany({ where: publicSupplierWhere, select: { slug: true, updatedAt: true } }),
    db.listing.findMany({ where: publicListingWhere, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/suppliers`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    ...cats.map((c) => ({ url: `${base}/categories/${c.slug}`, lastModified: c.createdAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...suppliers.map((s) => ({ url: `${base}/suppliers/${s.slug}`, lastModified: s.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...listings.map((l) => ({ url: `${base}/products/${l.slug}`, lastModified: l.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
