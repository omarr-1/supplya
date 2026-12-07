import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { publicExpertWhere } from "@/lib/queries";
import { splitComma } from "@/lib/format";
import { siteUrl } from "@/lib/constants";
import { Icon } from "@/components/icons";
import { SupplierLogo } from "@/components/ui";
import { rateLabel } from "@/components/cards";
import { getI18n } from "@/i18n/server";

const getExpert = cache(async (slug: string) => db.expert.findFirst({ where: { slug, ...publicExpertWhere } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const [e, i] = await Promise.all([getExpert((await params).slug), getI18n()]);
  if (!e) return { title: i.t("ex.notFound") };
  return { title: `${e.name} — ${i.L(e, "headline")}`, description: i.L(e, "bio").slice(0, 160), alternates: { canonical: `/experts/${e.slug}` } };
}

export default async function ExpertProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getExpert((await params).slug);
  if (!e) notFound();
  const i = await getI18n();
  const { t, L, f } = i;
  const user = await getCurrentUser();
  const isOwner = user?.id === e.ownerId;
  if (!isOwner) await db.expert.update({ where: { id: e.id }, data: { profileViews: { increment: 1 } } }).catch(() => undefined);
  const areas = e.specialties.split(",").filter(Boolean);
  const langs = e.languages.split(",").filter(Boolean);
  const industries = splitComma(e.industries);
  const rate = await rateLabel(e);
  const canRequest = user && (user.role === "BUYER" || user.role === "SUPPLIER");
  const jsonLd = { "@context": "https://schema.org", "@type": "Person", name: e.name, jobTitle: e.headline, description: e.bio, url: `${siteUrl()}/experts/${e.slug}`, sameAs: [e.linkedinUrl, e.website].filter(Boolean) };

  return (
    <div className="container-page py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-ink-500"><Link href="/experts" className="hover:underline">{t("ex.eyebrow")}</Link></nav>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <SupplierLogo name={e.name} url={e.avatarUrl} size={104} className="rounded-full" alt={t("ex.avatarAlt", { n: e.name })} />
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">{e.name}</h1>
              <p className="mt-1 text-lg text-ink-600">{L(e, "headline")}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-600">
                {e.verified && <span className="tag bg-ok-100 text-ok"><Icon name="verified" size={12} />{t("ex.verified")}</span>}
                {e.freeConsultation && <span className="tag bg-accent-50 text-accent-700">{t("ex.freeConsult")}</span>}
                <span className="flex items-center gap-1"><Icon name="pin" size={15} />{e.city ? `${e.city}${i.locale === "ar" ? "، " : ", "}` : ""}{i.gov(e.governorate)}</span>
                {e.yearsExperience != null && <span className="flex items-center gap-1"><Icon name="clock" size={15} />{t("ex.years", { n: e.yearsExperience })}</span>}
              </div>
            </div>
          </div>

          <section className="mt-10">
            <h2 className="eyebrow mb-3">{t("ex.areas")}</h2>
            <ul className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-2">
              {areas.map((a) => <li key={a} className="flex gap-3 bg-white p-4 text-sm font-medium"><Icon name="check" size={16} className="mt-0.5 shrink-0 text-accent" />{i.area(a)}</li>)}
            </ul>
          </section>
          <section className="mt-10">
            <h2 className="eyebrow mb-3">{t("ex.about")}</h2>
            <p dir="auto" className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-800">{L(e, "bio")}</p>
          </section>
          {industries.length > 0 && (
            <section className="mt-10">
              <h2 className="eyebrow mb-3">{t("ex.industries")}</h2>
              <ul className="flex flex-wrap gap-2">{industries.map((x) => <li key={x} className="chip" dir="auto">{x}</li>)}</ul>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card divide-y divide-ink-100">
            <dl className="grid gap-4 p-5 text-sm">
              <div><dt className="text-xs text-ink-500">{t("ex.rates")}</dt><dd className="mt-0.5 font-medium">{rate}</dd></div>
              <div><dt className="text-xs text-ink-500">{t("ex.languages")}</dt><dd className="mt-0.5 font-medium">{langs.map((l) => t(l === "ar" ? "lang.ar" : "lang.en")).join(i.locale === "ar" ? "، " : ", ")}</dd></div>
              <div><dt className="text-xs text-ink-500">{t("ex.memberSince")}</dt><dd className="mt-0.5 font-medium">{f.date(e.createdAt)}</dd></div>
            </dl>
            {(e.linkedinUrl || e.website) && (
              <div className="flex gap-2 p-5">
                {e.linkedinUrl && <a href={e.linkedinUrl} target="_blank" rel="noopener noreferrer nofollow" aria-label="LinkedIn" className="btn-outline btn-sm h-10 w-10 p-0"><Icon name="linkedin" size={18} /></a>}
                {e.website && <a href={e.website} target="_blank" rel="noopener noreferrer nofollow" aria-label="Website" className="btn-outline btn-sm h-10 w-10 p-0"><Icon name="globe" size={18} /></a>}
              </div>
            )}
          </div>
          {!isOwner && (
            <div className="card p-5">
              <h2 className="font-semibold">{t("ex.contactT", { n: e.name })}</h2>
              <p className="mt-1 text-sm text-ink-600">{t("ex.contactB")}</p>
              <div className="mt-4">
                {canRequest ? (
                  <Link href={`/experts/request?expert=${e.slug}`} className="btn-primary w-full"><Icon name="briefcase" size={16} /> {t("ex.request")}</Link>
                ) : user ? (
                  <p className="text-xs text-ink-500">{t("ex.requestersOnly")}</p>
                ) : (
                  <Link href={`/login?next=${encodeURIComponent(`/experts/request?expert=${e.slug}`)}`} className="btn-dark w-full">{t("ex.signInToRequest")}</Link>
                )}
              </div>
            </div>
          )}
          {isOwner && <Link href="/expert/profile" className="btn-outline w-full"><Icon name="edit" size={16} /> {t("sp.editProfile")}</Link>}
        </aside>
      </div>
    </div>
  );
}
