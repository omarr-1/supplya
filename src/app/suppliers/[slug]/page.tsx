import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { recordView } from "@/lib/analytics";
import { listingCardSelect, isPremium, publicSupplierWhere } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { formatDate, formatMoq, splitComma, splitLines, yearsSince } from "@/lib/format";
import { SUPPLIER_TYPES, siteUrl, type SupplierType } from "@/lib/constants";
import { ListingCard } from "@/components/cards";
import { Icon } from "@/components/icons";
import { Cover, PremiumBadge, SupplierLogo, VerifiedBadge } from "@/components/ui";
import { InquiryForm } from "@/components/inquiry-form";
import { toggleFavoriteAction } from "@/app/actions/buyer";

const getSupplier = cache(async (slug: string) =>
  db.supplier.findFirst({
    where: { slug, ...publicSupplierWhere },
    include: {
      industry: true,
      images: { orderBy: { sortOrder: "asc" } },
      subscription: { include: { plan: true } },
      listings: { where: { status: "APPROVED" }, orderBy: [{ featured: "desc" }, { views: "desc" }], select: listingCardSelect },
    },
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getSupplier((await params).slug);
  if (!s) return { title: "Supplier not found" };
  const desc = `${s.name}: ${s.tagline ?? s.industry.name} in ${s.city ? `${s.city}, ` : ""}${s.governorate}, Egypt. ${s.description.slice(0, 120)}`;
  return {
    title: `${s.name} — ${s.industry.name} in ${s.governorate}`,
    description: desc.slice(0, 160),
    alternates: { canonical: `/suppliers/${s.slug}` },
    openGraph: { title: s.name, description: desc.slice(0, 200), images: s.coverUrl ? [s.coverUrl] : undefined },
  };
}

export default async function SupplierProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSupplier(slug);
  if (!s) notFound();
  const user = await getCurrentUser();
  const isOwner = user?.id === s.ownerId;
  if (!isOwner) await recordView(s.id);
  const isFav = user?.role === "BUYER" ? !!(await db.favorite.findUnique({ where: { userId_supplierId: { userId: user.id, supplierId: s.id } } })) : false;
  const ent = entitlementsFromSub(s.subscription);
  const premium = isPremium(s);
  const years = yearsSince(s.yearEstablished);
  const caps = splitLines(s.capabilities);
  const products = splitLines(s.productsSummary);
  const certs = splitComma(s.certifications);
  const markets = splitComma(s.exportMarkets);
  const back = `/suppliers/${s.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: s.name,
    description: s.description,
    url: `${siteUrl()}/suppliers/${s.slug}`,
    logo: s.logoUrl ? `${siteUrl()}${s.logoUrl}` : undefined,
    foundingDate: s.yearEstablished ? String(s.yearEstablished) : undefined,
    address: { "@type": "PostalAddress", addressLocality: s.city ?? undefined, addressRegion: s.governorate, addressCountry: "EG" },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="h-44 border-b border-ink-200 sm:h-60">
        <Cover url={s.coverUrl} icon={s.industry.icon} alt={`${s.name} facility`} />
      </div>
      <div className="container-page">
        <div className="flex flex-col gap-6 border-b border-ink-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <SupplierLogo name={s.name} url={s.logoUrl} size={112} className="relative z-10 -mt-14 border-4 border-white shadow-sm" />
            <div className="sm:pt-5">
              <nav aria-label="Breadcrumb" className="mb-2 text-xs text-ink-500">
                <Link href="/suppliers" className="hover:underline">Suppliers</Link> / <Link href={`/categories/${s.industry.slug}`} className="hover:underline">{s.industry.name}</Link>
              </nav>
              <h1 className="text-3xl font-semibold tracking-tight">{s.name}</h1>
              {s.tagline && <p className="mt-1 text-ink-600">{s.tagline}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-600">
                {s.verified && <VerifiedBadge />}
                {premium && <PremiumBadge />}
                <span className="flex items-center gap-1"><Icon name="pin" size={15} />{s.city ? `${s.city}, ` : ""}{s.governorate}</span>
                {years !== null && <span className="flex items-center gap-1"><Icon name="clock" size={15} />{years} years in business</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {isOwner ? (
              <Link href="/supplier/profile" className="btn-outline"><Icon name="edit" size={16} /> Edit profile</Link>
            ) : (
              <>
                <Link href={`/rfq/new?supplier=${s.slug}`} className="btn-primary"><Icon name="file" size={16} /> Request a quote</Link>
                <a href="#contact" className="btn-outline"><Icon name="message" size={16} /> Contact</a>
                {(!user || user.role === "BUYER") && (
                  <form action={toggleFavoriteAction}>
                    <input type="hidden" name="supplierId" value={s.id} />
                    <input type="hidden" name="back" value={back} />
                    <button type="submit" className={`btn-outline ${isFav ? "border-signal text-signal" : ""}`} aria-pressed={isFav}>
                      <Icon name="heart" size={16} fill={isFav ? "currentColor" : "none"} /> {isFav ? "Saved" : "Save"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>

        <div className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-12">
            <section>
              <h2 className="eyebrow mb-3">About</h2>
              <div className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{s.description}</div>
            </section>

            {products.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">Main products & services</h2>
                <ul className="flex flex-wrap gap-2">{products.map((p) => <li key={p} className="chip">{p}</li>)}</ul>
              </section>
            )}

            {caps.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">Manufacturing capabilities</h2>
                <ul className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-2">
                  {caps.map((c) => (
                    <li key={c} className="flex gap-3 bg-white p-4 text-sm"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-signal" />{c}</li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <div className="mb-4 flex items-end justify-between">
                <h2 className="eyebrow">Product listings ({s.listings.length})</h2>
              </div>
              {s.listings.length === 0 ? (
                <p className="text-sm text-ink-500">No public listings yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{s.listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
              )}
            </section>

            {ent.gallery && s.images.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">Facility</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {s.images.map((img) => (
                    <figure key={img.id} className="overflow-hidden rounded-md border border-ink-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.caption || `${s.name} facility`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                      {img.caption && <figcaption className="px-3 py-2 text-xs text-ink-600">{img.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card divide-y divide-ink-100">
              <h2 className="px-5 py-4 text-sm font-semibold">Company facts</h2>
              <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-sm">
                <div><dt className="text-xs text-ink-500">Industry</dt><dd className="mt-0.5 font-medium">{s.industry.name}</dd></div>
                <div><dt className="text-xs text-ink-500">Type</dt><dd className="mt-0.5 font-medium">{SUPPLIER_TYPES[s.supplierType as SupplierType] ?? s.supplierType}</dd></div>
                <div><dt className="text-xs text-ink-500">Established</dt><dd className="mt-0.5 font-medium">{s.yearEstablished ?? "—"}</dd></div>
                <div><dt className="text-xs text-ink-500">Employees</dt><dd className="mt-0.5 font-medium">{s.employees ?? "—"}</dd></div>
                <div><dt className="text-xs text-ink-500">Minimum order</dt><dd className="mt-0.5 font-medium">{s.moq ? formatMoq(s.moq, s.moqUnit) : "Flexible"}</dd></div>
                <div><dt className="text-xs text-ink-500">Member since</dt><dd className="mt-0.5 font-medium">{formatDate(s.createdAt)}</dd></div>
              </dl>
              {certs.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">Certifications</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">{certs.map((c) => <li key={c} className="chip"><Icon name="shield" size={12} />{c}</li>)}</ul>
                </div>
              )}
              {markets.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">Export markets</p>
                  <p className="mt-1 text-sm">{markets.join(", ")}</p>
                </div>
              )}
              {s.verified && (
                <div className="flex gap-2 px-5 py-4 text-xs text-ink-600">
                  <Icon name="verified" size={16} className="shrink-0 text-ok" />
                  Verified by Supplya on {formatDate(s.verifiedAt)}: commercial registration and facility checked.
                </div>
              )}
            </div>

            <div id="contact" className="card scroll-mt-24 p-5">
              <h2 className="text-sm font-semibold">Contact {s.name}</h2>
              {user ? (
                <ul className="mt-3 space-y-2 text-sm">
                  {s.phone && <li className="flex items-center gap-2"><Icon name="phone" size={15} className="text-ink-400" /><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="link">{s.phone}</a></li>}
                  {s.email && <li className="flex items-center gap-2"><Icon name="mail" size={15} className="text-ink-400" /><a href={`mailto:${s.email}`} className="link break-all">{s.email}</a></li>}
                  {s.website && <li className="flex items-center gap-2"><Icon name="globe" size={15} className="text-ink-400" /><a href={s.website} target="_blank" rel="noopener noreferrer nofollow" className="link break-all">{s.website.replace(/^https?:\/\//, "")}</a></li>}
                  {s.address && <li className="flex items-start gap-2"><Icon name="pin" size={15} className="mt-0.5 text-ink-400" />{s.address}</li>}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-ink-600"><Link href={`/login?next=${encodeURIComponent(back + "#contact")}`} className="link">Sign in</Link> to see phone, email and website.</p>
              )}
              {!isOwner && (
                <div className="mt-5 border-t border-ink-100 pt-5">
                  {user?.role === "BUYER" ? (
                    <InquiryForm supplierId={s.id} defaultSubject={`Inquiry for ${s.name}`} />
                  ) : user ? (
                    <p className="text-xs text-ink-500">Messaging is available to buyer accounts.</p>
                  ) : (
                    <Link href={`/login?next=${encodeURIComponent(back + "#contact")}`} className="btn-dark w-full">Sign in to message</Link>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
