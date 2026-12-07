import Link from "next/link";
import { db } from "@/lib/db";
import { Icon } from "@/components/icons";
import { ExpertCard, ListingCard, SupplierCard, SupplierFeatureCard } from "@/components/cards";
import {
  activeCategories, expertCardSelect, expireLapsedSubscriptions, featuredSuppliers, listingCardSelect, publicExpertWhere, publicListingWhere, publicSupplierWhere, supplierCardSelect, toCard,
} from "@/lib/queries";
import { SearchBar } from "@/components/search-bar";
import { getI18n } from "@/i18n/server";
import { initials } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await expireLapsedSubscriptions();
  const i = await getI18n();
  const { t, L, f } = i;
  const [categories, featured, verified, popular, recent, experts, counts] = await Promise.all([
    activeCategories(),
    featuredSuppliers(3),
    db.supplier.findMany({ where: { ...publicSupplierWhere, verified: true }, orderBy: [{ profileViews: "desc" }], take: 6, select: supplierCardSelect }),
    db.listing.findMany({ where: publicListingWhere, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 8, select: listingCardSelect }),
    db.supplier.findMany({ where: publicSupplierWhere, orderBy: { createdAt: "desc" }, take: 4, select: supplierCardSelect }),
    db.expert.findMany({ where: publicExpertWhere, orderBy: [{ verified: "desc" }, { profileViews: "desc" }], take: 3, select: expertCardSelect }),
    Promise.all([
      db.supplier.count({ where: publicSupplierWhere }),
      db.supplier.count({ where: { ...publicSupplierWhere, verified: true } }),
      db.listing.count({ where: publicListingWhere }),
      db.supplier.groupBy({ by: ["governorate"], where: publicSupplierWhere }).then((r) => r.length),
    ]),
  ]);
  const catCounts = await db.supplier.groupBy({ by: ["industryId"], where: publicSupplierWhere, _count: true });
  const countByCat = new Map(catCounts.map((c) => [c.industryId, c._count]));
  const featuredIndustries = [...categories].sort((a, b) => (countByCat.get(b.id) || 0) - (countByCat.get(a.id) || 0)).slice(0, 4);
  const samples = [t("home.sample1"), t("home.sample2"), t("home.sample3"), t("home.sample4"), t("home.sample5")];
  const arrow = <Icon name="arrow" size={15} className="flip-rtl" />;

  return (
    <>
      <section className="blueprint relative overflow-hidden text-white">
        <div className="container-page relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-ink-400">{t("home.eyebrow")}</p>
            <h1 className="h-display mt-5 max-w-3xl">
              {t("home.title1")} <span className="text-accent-300">{t("home.titleAccent")}</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">{t("home.lede")}</p>
            <div className="mt-10 max-w-2xl">
              <SearchBar />
              <p className="mt-3 text-xs text-ink-400">
                {t("home.try")}{" "}
                {samples.map((s, k) => (
                  <span key={s}>{k > 0 && (i.locale === "ar" ? "، " : ", ")}<Link href={`/products?q=${encodeURIComponent(s)}`} className="text-ink-200 underline decoration-ink-600 underline-offset-4 hover:decoration-white">{s}</Link></span>
                ))}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-700 bg-ink-700">
            {([
              [f.num(counts[0]), t("home.stat.suppliers")],
              [f.num(counts[1]), t("home.stat.verified")],
              [f.num(counts[2]), t("home.stat.listings")],
              [f.num(counts[3]), t("home.stat.govs")],
            ] as const).map(([v, l]) => (
              <div key={l} className="bg-ink-900 p-5">
                <dt className="text-xs text-ink-400">{l}</dt>
                <dd className="mt-2 font-mono text-3xl font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("home.ind.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.ind.title")}</h2>
          </div>
          <Link href="/categories" className="btn-ghost btn-sm hidden sm:inline-flex">{t("home.ind.all")} {arrow}</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id} className="bg-white">
              <Link href={`/categories/${c.slug}`} className="group flex h-full items-start gap-3 p-4 transition-colors hover:bg-ink-50 sm:p-5">
                <Icon name={c.icon} size={22} className="mt-0.5 shrink-0 text-ink-500 group-hover:text-accent" />
                <span>
                  <span className="block text-sm font-medium leading-snug">{L(c, "name")}</span>
                  <span className="mt-1 block font-mono text-[11px] text-ink-400">{t("home.nSuppliers", { n: countByCat.get(c.id) || 0 })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="border-y border-ink-200 bg-ink-50">
          <div className="container-page py-20">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t("home.feat.eyebrow")}</p>
                <h2 className="h-section mt-2">{t("home.feat.title")}</h2>
              </div>
              <Link href="/suppliers" className="btn-ghost btn-sm hidden sm:inline-flex">{t("home.feat.directory")} {arrow}</Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">{featured.map((s) => <SupplierFeatureCard key={s.id} s={toCard(s)} />)}</div>
            <p className="mt-4 text-xs text-ink-500">{t("home.feat.sponsored")}</p>
          </div>
        </section>
      )}

      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("home.pop.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.pop.title")}</h2>
          </div>
          <Link href="/products" className="btn-ghost btn-sm hidden sm:inline-flex">{t("home.pop.all")} {arrow}</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{popular.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      </section>

      <section className="border-y border-ink-200">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">{t("home.rfq.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.rfq.title")}</h2>
            <p className="mt-4 text-ink-600">{t("home.rfq.body")}</p>
            <Link href="/rfq/new" className="btn-primary mt-8">{t("c.postRfq")} <Icon name="arrow" size={16} className="flip-rtl" /></Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-3">
            {([["01", t("home.step1.t"), t("home.step1.b")], ["02", t("home.step2.t"), t("home.step2.b")], ["03", t("home.step3.t"), t("home.step3.b")]] as const).map(([n, ti, b]) => (
              <li key={n} className="bg-white p-6">
                <span className="font-mono text-xs text-accent">{n}</span>
                <p className="mt-3 font-semibold">{ti}</p>
                <p className="mt-2 text-sm text-ink-600">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{t("home.ver.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.ver.title")}</h2>
            <p className="mt-2 max-w-xl text-sm text-ink-600">{t("home.ver.body")}</p>
          </div>
          <Link href="/suppliers?verified=1" className="btn-ghost btn-sm hidden sm:inline-flex">{t("home.ver.all")} {arrow}</Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{verified.map((s) => <SupplierCard key={s.id} s={toCard(s)} />)}</div>
      </section>

      {/* Hire an expert */}
      <section className="border-y border-ink-800 bg-ink-900 text-white">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow text-accent-300">{t("home.exp.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.exp.title")}</h2>
            <p className="mt-4 text-ink-300">{t("home.exp.body")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/experts" className="btn-primary"><Icon name="briefcase" size={16} /> {t("home.exp.cta")}</Link>
              <Link href="/experts/request" className="btn border border-ink-600 text-white hover:border-ink-400">{t("home.exp.cta2")}</Link>
            </div>
          </div>
          {experts.length > 0 ? (
            <div className="grid gap-4 text-ink-900 md:grid-cols-3">{experts.map((e) => <ExpertCard key={e.id} e={e} />)}</div>
          ) : (
            <ul className="grid gap-px overflow-hidden rounded-md border border-ink-700 bg-ink-700 sm:grid-cols-2">
              {["OPERATIONS", "QUALITY", "MARKETING", "EXPORT"].map((a) => <li key={a} className="bg-ink-900 p-5 text-sm">{i.area(a)}</li>)}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-ink-50">
        <div className="container-page grid gap-14 py-20 lg:grid-cols-2">
          <div>
            <p className="eyebrow">{t("home.fi.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.fi.title")}</h2>
            <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
              {featuredIndustries.map((c) => (
                <li key={c.id}>
                  <Link href={`/categories/${c.slug}`} className="group flex items-center gap-4 py-4">
                    <Icon name={c.icon} size={24} className="text-ink-400 group-hover:text-accent" />
                    <span className="flex-1">
                      <span className="block font-medium group-hover:underline">{L(c, "name")}</span>
                      <span className="block text-sm text-ink-500">{L(c, "description")}</span>
                    </span>
                    <Icon name="arrow" size={16} className="flip-rtl text-ink-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">{t("home.recent.eyebrow")}</p>
            <h2 className="h-section mt-2">{t("home.recent.title")}</h2>
            <ul className="mt-8 space-y-3">
              {recent.map((s) => (
                <li key={s.id}>
                  <Link href={`/suppliers/${s.slug}`} className="card flex items-center gap-4 p-4 hover:border-ink-400">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] font-mono text-sm font-semibold text-white" style={{ background: s.brandColor ?? "#16181B" }}>{initials(s.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{L(s, "name")}</span>
                      <span className="block truncate text-xs text-ink-500">{L(s.industry, "name")} · {i.gov(s.governorate)}</span>
                    </span>
                    {s.verified && <Icon name="verified" size={18} className="text-ok" />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <p className="eyebrow">{t("home.facts.eyebrow")}</p>
        <h2 className="h-section mt-2 max-w-2xl">{t("home.facts.title")}</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 md:grid-cols-3">
          {([["home.fact1.v", "home.fact1.l", "home.fact1.n"], ["home.fact2.v", "home.fact2.l", "home.fact2.n"], ["home.fact3.v", "home.fact3.l", "home.fact3.n"]] as const).map(([v, l, n]) => (
            <div key={v} className="bg-white p-6">
              <p className="font-mono text-4xl font-semibold tabular-nums">{t(v)}</p>
              <p className="mt-2 font-medium">{t(l)}</p>
              <p className="mt-1 text-xs text-ink-500">{t(n)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="blueprint grid gap-8 rounded-md px-8 py-14 text-white sm:px-12 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-ink-400">{t("home.join.eyebrow")}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">{t("home.join.title")}</h2>
            <p className="mt-4 max-w-xl text-ink-300">{t("home.join.body")}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/register?type=supplier" className="btn-primary">{t("home.join.cta")}</Link>
            <Link href="/pricing" className="btn border border-ink-600 text-white hover:border-ink-400">{t("home.join.plans")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
