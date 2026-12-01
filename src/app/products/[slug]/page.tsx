import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { recordView } from "@/lib/analytics";
import { listingCardSelect, publicListingWhere } from "@/lib/queries";
import { formatMoq, formatPrice, parseSpecs, splitLines } from "@/lib/format";
import { siteUrl } from "@/lib/constants";
import { Icon } from "@/components/icons";
import { ListingCard } from "@/components/cards";
import { ProductImage, SupplierLogo, VerifiedBadge } from "@/components/ui";
import { InquiryForm } from "@/components/inquiry-form";
import { Gallery } from "./gallery";

const getListing = cache(async (slug: string) =>
  db.listing.findFirst({
    where: { slug, ...publicListingWhere },
    include: { images: { orderBy: { sortOrder: "asc" } }, category: true, supplier: { include: { industry: true } } },
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = await getListing((await params).slug);
  if (!l) return { title: "Listing not found" };
  return {
    title: `${l.title} — ${l.supplier.name}`,
    description: `${l.title} from ${l.supplier.name}, ${l.supplier.governorate}, Egypt. ${formatPrice(l)}. MOQ ${formatMoq(l.moq, l.moqUnit)}. ${l.description.slice(0, 90)}`.slice(0, 160),
    alternates: { canonical: `/products/${l.slug}` },
    openGraph: { title: l.title, images: l.images[0] ? [l.images[0].url] : undefined },
  };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();
  const user = await getCurrentUser();
  const isOwner = user?.id === l.supplier.ownerId;
  if (!isOwner) await recordView(l.supplierId, l.id);
  const specs = parseSpecs(l.specs);
  const caps = splitLines(l.capabilities);
  const related = await db.listing.findMany({
    where: { ...publicListingWhere, categoryId: l.categoryId, id: { not: l.id } },
    orderBy: { views: "desc" }, take: 4, select: listingCardSelect,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: l.title,
    description: l.description,
    category: l.category.name,
    image: l.images.map((i) => `${siteUrl()}${i.url}`),
    brand: { "@type": "Organization", name: l.supplier.name },
    ...(l.priceOnRequest || l.priceMin == null
      ? {}
      : { offers: { "@type": "AggregateOffer", priceCurrency: l.currency, lowPrice: l.priceMin, highPrice: l.priceMax ?? l.priceMin, availability: "https://schema.org/InStock" } }),
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-ink-500">
        <Link href="/products" className="hover:underline">Products</Link> / <Link href={`/categories/${l.category.slug}`} className="hover:underline">{l.category.name}</Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          {l.images.length > 0 ? (
            <Gallery images={l.images.map((i) => i.url)} title={l.title} />
          ) : (
            <div className="aspect-[4/3] overflow-hidden rounded-md border border-ink-200"><ProductImage icon={l.category.icon} alt={l.title} /></div>
          )}
        </div>
        <div>
          {l.type === "SERVICE" && <span className="tag mb-3 bg-signal-50 text-signal-700">Custom manufacturing service</span>}
          <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{l.title}</h1>
          <div className="mt-6 grid grid-cols-3 divide-x divide-ink-200 rounded-md border border-ink-200">
            <div className="p-4"><p className="eyebrow">Price</p><p className="mt-1.5 font-mono text-sm font-semibold">{formatPrice(l)}</p></div>
            <div className="p-4"><p className="eyebrow">MOQ</p><p className="mt-1.5 font-mono text-sm font-semibold">{formatMoq(l.moq, l.moqUnit)}</p></div>
            <div className="p-4"><p className="eyebrow">Lead time</p><p className="mt-1.5 font-mono text-sm font-semibold">{l.leadTimeDays != null ? `${l.leadTimeDays} days` : "Ask supplier"}</p></div>
          </div>
          <p className="mt-2 text-xs text-ink-500">Prices are set by the supplier and negotiated directly. Supplya does not process order payments.</p>
          {!isOwner && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/rfq/new?supplier=${l.supplier.slug}&listing=${l.slug}`} className="btn-primary"><Icon name="file" size={16} /> Request a quote</Link>
              <a href="#contact" className="btn-outline"><Icon name="message" size={16} /> Message supplier</a>
            </div>
          )}
          {isOwner && <Link href={`/supplier/listings/${l.id}/edit`} className="btn-outline mt-6"><Icon name="edit" size={16} /> Edit listing</Link>}

          <Link href={`/suppliers/${l.supplier.slug}`} className="card mt-8 flex items-center gap-4 p-4 hover:border-ink-400">
            <SupplierLogo name={l.supplier.name} url={l.supplier.logoUrl} size={48} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{l.supplier.name}</p>
              <p className="text-xs text-ink-500">{l.supplier.industry.name} · {l.supplier.governorate}</p>
            </div>
            {l.supplier.verified && <VerifiedBadge compact />}
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <section>
            <h2 className="eyebrow mb-3">Description</h2>
            <p className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{l.description}</p>
          </section>
          {specs.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">Specifications</h2>
              <table className="w-full max-w-3xl border-collapse overflow-hidden rounded-md border border-ink-200 text-sm">
                <tbody>
                  {specs.map((s, i) => (
                    <tr key={i} className="border-b border-ink-100 last:border-0">
                      <th scope="row" className="w-2/5 bg-ink-50 px-4 py-2.5 text-left font-medium text-ink-600">{s.label}</th>
                      <td className="px-4 py-2.5 font-mono text-[13px]">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {caps.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">Capabilities</h2>
              <ul className="space-y-2 text-sm">{caps.map((c) => <li key={c} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 text-signal" />{c}</li>)}</ul>
            </section>
          )}
        </div>
        {!isOwner && (
          <aside id="contact" className="card h-fit scroll-mt-24 p-5">
            <h2 className="text-sm font-semibold">Message {l.supplier.name}</h2>
            <div className="mt-4">
              {user?.role === "BUYER" ? (
                <InquiryForm supplierId={l.supplierId} listingId={l.id} defaultSubject={`Inquiry: ${l.title}`.slice(0, 140)} />
              ) : user ? (
                <p className="text-xs text-ink-500">Messaging is available to buyer accounts.</p>
              ) : (
                <Link href={`/login?next=${encodeURIComponent(`/products/${l.slug}#contact`)}`} className="btn-dark w-full">Sign in to message</Link>
              )}
            </div>
          </aside>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-ink-200 pt-10">
          <h2 className="h-section">More in {l.category.name}</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <ListingCard key={r.id} l={r} />)}</div>
        </section>
      )}
    </div>
  );
}
