import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { activeCategories, publicListingWhere, publicSupplierWhere } from "@/lib/queries";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Industries",
  description: "Browse Egyptian manufacturers by industry: textiles, food, chemicals, plastics, steel, construction materials, packaging, machinery and more.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [cats, sCounts, lCounts] = await Promise.all([
    activeCategories(),
    db.supplier.groupBy({ by: ["industryId"], where: publicSupplierWhere, _count: true }),
    db.listing.groupBy({ by: ["categoryId"], where: publicListingWhere, _count: true }),
  ]);
  const s = new Map(sCounts.map((c) => [c.industryId, c._count]));
  const l = new Map(lCounts.map((c) => [c.categoryId, c._count]));
  return (
    <div className="container-page py-12">
      <p className="eyebrow">Industries</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Browse by industry</h1>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <li key={c.id} className="bg-white">
            <Link href={`/categories/${c.slug}`} className="group flex h-full gap-4 p-6 hover:bg-ink-50">
              <Icon name={c.icon} size={28} className="shrink-0 text-ink-400 group-hover:text-signal" />
              <div>
                <h2 className="font-semibold group-hover:underline">{c.name}</h2>
                {c.description && <p className="mt-1 text-sm text-ink-600">{c.description}</p>}
                <p className="mt-3 font-mono text-xs text-ink-500">{s.get(c.id) || 0} suppliers · {l.get(c.id) || 0} listings</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
