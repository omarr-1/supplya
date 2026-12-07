import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { recordView } from "@/lib/analytics";
import { listingCardSelect, isPremium, publicSupplierWhere } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { splitComma, splitLines, yearsSince } from "@/lib/format";
import { isOpenNow, parseHours } from "@/lib/supplier-profile";
import { siteUrl } from "@/lib/constants";
import { ListingCard } from "@/components/cards";
import { Icon } from "@/components/icons";
import { Cover, PremiumBadge, SupplierLogo, VerifiedBadge, contrastText } from "@/components/ui";
import { InquiryForm } from "@/components/inquiry-form";
import { toggleFavoriteAction } from "@/app/actions/buyer";
import { getI18n } from "@/i18n/server";

const getSupplier = cache(async (slug: string) =>
  db.supplier.findFirst({
    where: { slug, ...publicSupplierWhere },
    include: {
      industry: true,
      images: { orderBy: { sortOrder: "asc" } },
      sections: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      subscription: { include: { plan: true } },
      listings: { where: { status: "APPROVED" }, orderBy: [{ pinned: "desc" }, { profileOrder: "asc" }, { createdAt: "asc" }], select: { ...listingCardSelect, pinned: true } },
    },
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const [s, i] = await Promise.all([getSupplier((await params).slug), getI18n()]);
  if (!s) return { title: i.t("sp.notFound") };
  const name = i.L(s, "name");
  const desc = `${name}: ${i.L(s, "tagline") || i.L(s.industry, "name")} — ${i.gov(s.governorate)}. ${i.L(s, "description").slice(0, 120)}`;
  return {
    title: i.t("sp.metaTitle", { name, industry: i.L(s.industry, "name"), gov: i.gov(s.governorate) }),
    description: desc.slice(0, 160),
    alternates: { canonical: `/suppliers/${s.slug}` },
    openGraph: { title: name, description: desc.slice(0, 200), images: s.coverUrl ? [s.coverUrl] : undefined },
  };
}

const SOCIAL: { key: "linkedinUrl" | "facebookUrl" | "instagramUrl" | "youtubeUrl"; icon: string; label: string }[] = [
  { key: "linkedinUrl", icon: "linkedin", label: "LinkedIn" },
  { key: "facebookUrl", icon: "facebook", label: "Facebook" },
  { key: "instagramUrl", icon: "instagram", label: "Instagram" },
  { key: "youtubeUrl", icon: "youtube", label: "YouTube" },
];

export default async function SupplierProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSupplier(slug);
  if (!s) notFound();
  const i = await getI18n();
  const { t, L, f } = i;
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
  const hours = parseHours(s.hours);
  const open = hours ? isOpenNow(hours) : false;
  const socials = SOCIAL.filter((x) => s[x.key]);
  const back = `/suppliers/${s.slug}`;
  const name = L(s, "name");
  // The supplier's brand colour drives this page's accents.
  const brand = s.brandColor ?? "#0A8F62";
  const brandText = contrastText(brand);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: s.name,
    alternateName: s.nameAr ?? undefined,
    description: s.description,
    url: `${siteUrl()}/suppliers/${s.slug}`,
    logo: s.logoUrl ? `${siteUrl()}${s.logoUrl}` : undefined,
    foundingDate: s.yearEstablished ? String(s.yearEstablished) : undefined,
    sameAs: socials.map((x) => s[x.key]).filter(Boolean),
    address: { "@type": "PostalAddress", addressLocality: s.city ?? undefined, addressRegion: s.governorate, addressCountry: "EG" },
  };

  return (
    <div style={{ ["--brand" as string]: brand, ["--brand-text" as string]: brandText }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="h-44 border-b border-ink-200 sm:h-60">
        <Cover url={s.coverUrl} icon={s.industry.icon} alt={t("sp.facilityAlt", { name })} color={brand} />
      </div>
      <div className="container-page">
        <div className="flex flex-col gap-6 border-b border-ink-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <SupplierLogo name={s.name} url={s.logoUrl} size={112} color={s.brandColor} alt={t("sp.logoAlt", { name })} className="relative z-10 -mt-14 border-4 border-white shadow-sm" />
            <div className="sm:pt-5">
              <nav aria-label="Breadcrumb" className="mb-2 text-xs text-ink-500">
                <Link href="/suppliers" className="hover:underline">{t("sp.suppliers")}</Link> / <Link href={`/categories/${s.industry.slug}`} className="hover:underline">{L(s.industry, "name")}</Link>
              </nav>
              <h1 className="text-3xl font-semibold tracking-tight">{name}</h1>
              {L(s, "tagline") && <p className="mt-1 text-ink-600">{L(s, "tagline")}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-600">
                {s.verified && <VerifiedBadge />}
                {premium && <PremiumBadge />}
                <span className="flex items-center gap-1"><Icon name="pin" size={15} />{s.city ? `${s.city}${i.locale === "ar" ? "، " : ", "}` : ""}{i.gov(s.governorate)}</span>
                {years !== null && <span className="flex items-center gap-1"><Icon name="clock" size={15} />{t("sp.years", { n: years })}</span>}
                {hours && <span className={`tag ${open ? "bg-ok-100 text-ok" : "bg-ink-100 text-ink-600"}`}>{open ? t("sp.openNow") : t("sp.closedNow")}</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {isOwner ? (
              <Link href="/supplier/profile" className="btn-outline"><Icon name="edit" size={16} /> {t("sp.editProfile")}</Link>
            ) : (
              <>
                <Link href={`/rfq/new?supplier=${s.slug}`} className="btn hover:opacity-90" style={{ background: "var(--brand)", color: "var(--brand-text)" }}><Icon name="file" size={16} /> {t("c.requestQuote")}</Link>
                <a href="#contact" className="btn-outline"><Icon name="message" size={16} /> {t("c.contact")}</a>
                {(!user || user.role === "BUYER") && (
                  <form action={toggleFavoriteAction}>
                    <input type="hidden" name="supplierId" value={s.id} />
                    <input type="hidden" name="back" value={back} />
                    <button type="submit" className="btn-outline" style={isFav ? { borderColor: "var(--brand)", color: "var(--brand)" } : undefined} aria-pressed={isFav}>
                      <Icon name="heart" size={16} fill={isFav ? "currentColor" : "none"} /> {isFav ? t("c.saved") : t("c.save")}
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
              <h2 className="eyebrow mb-3">{t("sp.about")}</h2>
              <div dir="auto" className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{L(s, "description")}</div>
            </section>

            {products.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">{t("sp.products")}</h2>
                <ul className="flex flex-wrap gap-2">{products.map((p) => <li key={p} className="chip" dir="auto">{p}</li>)}</ul>
              </section>
            )}

            {caps.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">{t("sp.caps")}</h2>
                <ul className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-2">
                  {caps.map((c) => (
                    <li key={c} className="flex gap-3 bg-white p-4 text-sm" dir="auto"><Icon name="check" size={16} className="mt-0.5 shrink-0" style={{ color: "var(--brand)" }} />{c}</li>
                  ))}
                </ul>
              </section>
            )}

            {s.sections.map((sec) => (
              <section key={sec.id} className="border-s-2 ps-5" style={{ borderColor: "var(--brand)" }}>
                <h2 className="text-lg font-semibold">{L(sec, "title")}</h2>
                <p dir="auto" className="mt-2 max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{L(sec, "body")}</p>
              </section>
            ))}

            <section>
              <h2 className="eyebrow mb-4">{t("sp.listings", { n: s.listings.length })}</h2>
              {s.listings.length === 0 ? (
                <p className="text-sm text-ink-500">{t("sp.noListings")}</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{s.listings.map((l) => <ListingCard key={l.id} l={l} pinned={l.pinned} />)}</div>
              )}
            </section>

            {ent.gallery && s.images.length > 0 && (
              <section>
                <h2 className="eyebrow mb-3">{t("sp.facility")}</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {s.images.map((img) => (
                    <figure key={img.id} className="overflow-hidden rounded-md border border-ink-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.caption || t("sp.facilityAlt", { name })} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                      {img.caption && <figcaption className="px-3 py-2 text-xs text-ink-600">{img.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card divide-y divide-ink-100">
              <h2 className="px-5 py-4 text-sm font-semibold">{t("sp.facts")}</h2>
              <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-sm">
                <div><dt className="text-xs text-ink-500">{t("c.industry")}</dt><dd className="mt-0.5 font-medium">{L(s.industry, "name")}</dd></div>
                <div><dt className="text-xs text-ink-500">{t("sp.type")}</dt><dd className="mt-0.5 font-medium">{i.stype(s.supplierType)}</dd></div>
                <div><dt className="text-xs text-ink-500">{t("sp.established")}</dt><dd className="mt-0.5 font-medium">{s.yearEstablished ?? "—"}</dd></div>
                <div><dt className="text-xs text-ink-500">{t("sp.employees")}</dt><dd className="mt-0.5 font-medium" dir="ltr">{s.employees ?? "—"}</dd></div>
                <div><dt className="text-xs text-ink-500">{t("sp.minOrder")}</dt><dd className="mt-0.5 font-medium">{s.moq ? f.moq(s.moq, s.moqUnit) : t("c.flexible")}</dd></div>
                <div><dt className="text-xs text-ink-500">{t("sp.memberSince")}</dt><dd className="mt-0.5 font-medium">{f.date(s.createdAt)}</dd></div>
              </dl>
              {hours && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">{t("sp.hours")} <span className="text-ink-400">({t("sp.cairoTime")})</span></p>
                  <p className="mt-1 text-sm">{hours.days.map((d) => i.tk(`day.${d}`)).join(i.locale === "ar" ? "، " : ", ")}</p>
                  <p className="mt-0.5 font-mono text-sm" dir="ltr">{hours.open} – {hours.close}</p>
                </div>
              )}
              {certs.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">{t("sp.certs")}</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">{certs.map((c) => <li key={c} className="chip" dir="auto"><Icon name="shield" size={12} />{c}</li>)}</ul>
                </div>
              )}
              {markets.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">{t("sp.markets")}</p>
                  <p className="mt-1 text-sm" dir="auto">{markets.join(", ")}</p>
                </div>
              )}
              {s.verified && (
                <div className="flex gap-2 px-5 py-4 text-xs text-ink-600">
                  <Icon name="verified" size={16} className="shrink-0 text-ok" />
                  {t("sp.verifiedOn", { date: f.date(s.verifiedAt) })}
                </div>
              )}
              {socials.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs text-ink-500">{t("sp.follow")}</p>
                  <ul className="mt-2 flex gap-2">
                    {socials.map((x) => (
                      <li key={x.key}>
                        <a href={s[x.key]!} target="_blank" rel="noopener noreferrer nofollow" aria-label={x.label} className="btn-outline btn-sm h-10 w-10 p-0"><Icon name={x.icon} size={18} /></a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div id="contact" className="card scroll-mt-24 p-5">
              <h2 className="text-sm font-semibold">{t("sp.contactT", { name })}</h2>
              {user ? (
                <ul className="mt-3 space-y-2 text-sm">
                  {s.phone && <li className="flex items-center gap-2"><Icon name="phone" size={15} className="text-ink-400" /><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="link" dir="ltr">{s.phone}</a></li>}
                  {s.whatsapp && <li className="flex items-center gap-2"><Icon name="whatsapp" size={15} className="text-ink-400" /><a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="link" dir="ltr">{s.whatsapp}</a></li>}
                  {s.email && <li className="flex items-center gap-2"><Icon name="mail" size={15} className="text-ink-400" /><a href={`mailto:${s.email}`} className="link break-all">{s.email}</a></li>}
                  {s.website && <li className="flex items-center gap-2"><Icon name="globe" size={15} className="text-ink-400" /><a href={s.website} target="_blank" rel="noopener noreferrer nofollow" className="link break-all" dir="ltr">{s.website.replace(/^https?:\/\//, "")}</a></li>}
                  {s.address && <li className="flex items-start gap-2"><Icon name="pin" size={15} className="mt-0.5 text-ink-400" /><span dir="auto">{s.address}</span></li>}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-ink-600"><Link href={`/login?next=${encodeURIComponent(back + "#contact")}`} className="link">{t("sp.signIn")}</Link> {t("sp.signInContact")}</p>
              )}
              {!isOwner && (
                <div className="mt-5 border-t border-ink-100 pt-5">
                  {user?.role === "BUYER" ? (
                    <InquiryForm supplierId={s.id} defaultSubject={t("inq.defaultSubject", { name })} />
                  ) : user ? (
                    <p className="text-xs text-ink-500">{t("c.buyersOnlyMessaging")}</p>
                  ) : (
                    <Link href={`/login?next=${encodeURIComponent(back + "#contact")}`} className="btn-dark w-full">{t("c.signInToMessage")}</Link>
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
