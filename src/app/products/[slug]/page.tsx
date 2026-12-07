import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { recordView } from "@/lib/analytics";
import { listingCardSelect, publicListingWhere } from "@/lib/queries";
import { parseSpecs, splitLines } from "@/lib/format";
import { siteUrl } from "@/lib/constants";
import { Icon } from "@/components/icons";
import { ListingCard } from "@/components/cards";
import { ProductImage, SupplierLogo, VerifiedBadge } from "@/components/ui";
import { InquiryForm } from "@/components/inquiry-form";
import { getI18n } from "@/i18n/server";
import { Gallery } from "./gallery";

const getListing = cache(async (slug: string) =>
  db.listing.findFirst({
    where: { slug, ...publicListingWhere },
    include: { images: { orderBy: { sortOrder: "asc" } }, category: true, supplier: { include: { industry: true } } },
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const [l, i] = await Promise.all([getListing((await params).slug), getI18n()]);
  if (!l) return { title: i.t("lp.notFound") };
  const title = i.L(l, "title");
  return {
    title: `${title} — ${i.L(l.supplier, "name")}`,
    description: `${title} · ${i.L(l.supplier, "name")}, ${i.gov(l.supplier.governorate)}. ${i.f.price(l)}. ${i.t("c.moqValue", { n: i.f.moq(l.moq, l.moqUnit) })}. ${i.L(l, "description").slice(0, 90)}`.slice(0, 160),
    alternates: { canonical: `/products/${l.slug}` },
    openGraph: { title, images: l.images[0] ? [l.images[0].url] : undefined },
  };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();
  const i = await getI18n();
  const { t, L, f } = i;
  const user = await getCurrentUser();
  const isOwner = user?.id === l.supplier.ownerId;
  if (!isOwner) await recordView(l.supplierId, l.id);
  const specs = parseSpecs(l.specs);
  const caps = splitLines(l.capabilities);
  const title = L(l, "title");
  const supplierName = L(l.supplier, "name");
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
    image: l.images.map((im) => `${siteUrl()}${im.url}`),
    brand: { "@type": "Organization", name: l.supplier.name },
    ...(l.priceOnRequest || l.priceMin == null
      ? {}
      : { offers: { "@type": "AggregateOffer", priceCurrency: l.currency, lowPrice: l.priceMin, highPrice: l.priceMax ?? l.priceMin, availability: "https://schema.org/InStock" } }),
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-ink-500">
        <Link href="/products" className="hover:underline">{t("lp.products")}</Link> / <Link href={`/categories/${l.category.slug}`} className="hover:underline">{L(l.category, "name")}</Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          {l.images.length > 0 ? (
            <Gallery images={l.images.map((im) => im.url)} title={title} />
          ) : (
            <div className="aspect-[4/3] overflow-hidden rounded-md border border-ink-200"><ProductImage icon={l.category.icon} alt={title} /></div>
          )}
        </div>
        <div>
          {l.type === "SERVICE" && <span className="tag mb-3 bg-accent-50 text-accent-700">{t("lp.service")}</span>}
          <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{title}</h1>
          <div className="mt-6 grid grid-cols-3 divide-x divide-ink-200 rounded-md border border-ink-200 rtl:divide-x-reverse">
            <div className="p-4"><p className="eyebrow">{t("lp.price")}</p><p className="mt-1.5 font-mono text-sm font-semibold">{f.price(l)}</p></div>
            <div className="p-4"><p className="eyebrow">{t("c.moq")}</p><p className="mt-1.5 font-mono text-sm font-semibold">{f.moq(l.moq, l.moqUnit)}</p></div>
            <div className="p-4"><p className="eyebrow">{t("lp.leadTime")}</p><p className="mt-1.5 font-mono text-sm font-semibold">{l.leadTimeDays != null ? t("lp.days", { n: l.leadTimeDays }) : t("lp.askSupplier")}</p></div>
          </div>
          <p className="mt-2 text-xs text-ink-500">{t("lp.priceNote")}</p>
          {!isOwner && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/rfq/new?supplier=${l.supplier.slug}&listing=${l.slug}`} className="btn-primary"><Icon name="file" size={16} /> {t("c.requestQuote")}</Link>
              <a href="#contact" className="btn-outline"><Icon name="message" size={16} /> {t("lp.message")}</a>
            </div>
          )}
          {isOwner && <Link href={`/supplier/listings/${l.id}/edit`} className="btn-outline mt-6"><Icon name="edit" size={16} /> {t("lp.editListing")}</Link>}

          <Link href={`/suppliers/${l.supplier.slug}`} className="card mt-8 flex items-center gap-4 p-4 hover:border-ink-400">
            <SupplierLogo name={l.supplier.name} url={l.supplier.logoUrl} size={48} color={l.supplier.brandColor} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{supplierName}</p>
              <p className="text-xs text-ink-500">{L(l.supplier.industry, "name")} · {i.gov(l.supplier.governorate)}</p>
            </div>
            {l.supplier.verified && <VerifiedBadge compact />}
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <section>
            <h2 className="eyebrow mb-3">{t("lp.description")}</h2>
            <p dir="auto" className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{L(l, "description")}</p>
          </section>
          {specs.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">{t("lp.specs")}</h2>
              <table className="w-full max-w-3xl border-collapse overflow-hidden rounded-md border border-ink-200 text-sm">
                <tbody>
                  {specs.map((sp, k) => (
                    <tr key={k} className="border-b border-ink-100 last:border-0">
                      <th scope="row" className="w-2/5 bg-ink-50 px-4 py-2.5 text-start font-medium text-ink-600" dir="auto">{sp.label}</th>
                      <td className="px-4 py-2.5 font-mono text-[13px]" dir="auto">{sp.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {caps.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">{t("lp.caps")}</h2>
              <ul className="space-y-2 text-sm">{caps.map((c) => <li key={c} className="flex gap-2" dir="auto"><Icon name="check" size={16} className="mt-0.5 text-accent" />{c}</li>)}</ul>
            </section>
          )}
        </div>
        {!isOwner && (
          <aside id="contact" className="card h-fit scroll-mt-24 p-5">
            <h2 className="text-sm font-semibold">{t("lp.messageT", { name: supplierName })}</h2>
            <div className="mt-4">
              {user?.role === "BUYER" ? (
                <InquiryForm supplierId={l.supplierId} listingId={l.id} defaultSubject={t("inq.listingSubject", { name: title }).slice(0, 140)} />
              ) : user ? (
                <p className="text-xs text-ink-500">{t("c.buyersOnlyMessaging")}</p>
              ) : (
                <Link href={`/login?next=${encodeURIComponent(`/products/${l.slug}#contact`)}`} className="btn-dark w-full">{t("c.signInToMessage")}</Link>
              )}
            </div>
          </aside>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-ink-200 pt-10">
          <h2 className="h-section">{t("lp.more", { name: L(l.category, "name") })}</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <ListingCard key={r.id} l={r} />)}</div>
        </section>
      )}
    </div>
  );
}
