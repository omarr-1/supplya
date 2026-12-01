import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { listingCardSelect, publicListingWhere, publicSupplierWhere, supplierCardSelect, toCard } from "@/lib/queries";
import { ListingCard, SupplierCard } from "@/components/cards";
import { Icon } from "@/components/icons";
import { EmptyState } from "@/components/ui";

async function getCategory(slug: string) {
  return db.category.findFirst({ where: { slug, active: true } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  if (!c) return { title: "Industry not found" };
  return {
    title: `${c.name} manufacturers in Egypt`,
    description: `Find Egyptian ${c.name.toLowerCase()} manufacturers and suppliers. ${c.description ?? ""}`.slice(0, 160),
    alternates: { canonical: `/categories/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  const [suppliers, listings, sCount, lCount] = await Promise.all([
    db.supplier.findMany({ where: { ...publicSupplierWhere, industryId: c.id }, orderBy: [{ subscription: { plan: { searchBoost: "desc" } } }, { verified: "desc" }], take: 6, select: supplierCardSelect }),
    db.listing.findMany({ where: { ...publicListingWhere, categoryId: c.id }, orderBy: { views: "desc" }, take: 8, select: listingCardSelect }),
    db.supplier.count({ where: { ...publicSupplierWhere, industryId: c.id } }),
    db.listing.count({ where: { ...publicListingWhere, categoryId: c.id } }),
  ]);
  return (
    <div>
      <section className="blueprint text-white">
        <div className="container-page py-14">
          <nav aria-label="Breadcrumb" className="text-xs text-ink-400"><Link href="/categories" className="hover:underline">Industries</Link></nav>
          <div className="mt-4 flex items-start gap-5">
            <Icon name={c.icon} size={44} className="mt-1 shrink-0 text-signal" strokeWidth={1.3} />
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{c.name}</h1>
              {c.description && <p className="mt-3 max-w-2xl text-ink-300">{c.description}</p>}
              <p className="mt-4 font-mono text-sm text-ink-400">{sCount} suppliers · {lCount} listings</p>
            </div>
          </div>
        </div>
      </section>
      <div className="container-page space-y-16 py-14">
        <section>
          <div className="flex items-end justify-between">
            <h2 className="h-section">Suppliers</h2>
            {sCount > 0 && <Link href={`/suppliers?industry=${c.slug}`} className="btn-ghost btn-sm">All {sCount} <Icon name="arrow" size={15} /></Link>}
          </div>
          <div className="mt-6">
            {suppliers.length === 0 ? (
              <EmptyState title="No suppliers listed here yet" body="Manufacturers in this industry can join for free." action={<Link href="/register?type=supplier" className="btn-dark btn-sm">List your company</Link>} />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{suppliers.map((s) => <SupplierCard key={s.id} s={toCard(s)} />)}</div>
            )}
          </div>
        </section>
        {listings.length > 0 && (
          <section>
            <div className="flex items-end justify-between">
              <h2 className="h-section">Products & services</h2>
              <Link href={`/products?category=${c.slug}`} className="btn-ghost btn-sm">All {lCount} <Icon name="arrow" size={15} /></Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          </section>
        )}
        <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Can&apos;t find the right {c.name.toLowerCase()} supplier?</p>
            <p className="mt-1 text-sm text-ink-600">Post an RFQ and it will be sent to suppliers in this industry.</p>
          </div>
          <Link href={`/rfq/new?category=${c.slug}`} className="btn-primary shrink-0">Post an RFQ</Link>
        </section>
      </div>
    </div>
  );
}
