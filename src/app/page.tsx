import Link from "next/link";
import { db } from "@/lib/db";
import { Icon } from "@/components/icons";
import { ListingCard, SupplierCard, SupplierFeatureCard } from "@/components/cards";
import { activeCategories, expireLapsedSubscriptions, featuredSuppliers, listingCardSelect, publicListingWhere, publicSupplierWhere, supplierCardSelect, toCard } from "@/lib/queries";
import { formatNumber } from "@/lib/format";
import { SearchBar } from "@/components/search-bar";

export const dynamic = "force-dynamic";

// Context figures about Egyptian industry, with sources; shown alongside live marketplace counts.
const INDUSTRY_FACTS = [
  { value: "27", label: "governorates", note: "From Alexandria and the Delta to Upper Egypt and the Red Sea coast" },
  { value: "~15%", label: "of GDP from manufacturing", note: "Approximate share; World Bank national accounts data" },
  { value: "~12%", label: "of world trade passes the Suez Canal", note: "Commonly cited estimate; next to the SCZone industrial areas" },
];

export default async function HomePage() {
  await expireLapsedSubscriptions();
  const [categories, featured, verified, popular, recent, counts] = await Promise.all([
    activeCategories(),
    featuredSuppliers(3),
    db.supplier.findMany({ where: { ...publicSupplierWhere, verified: true }, orderBy: [{ profileViews: "desc" }], take: 6, select: supplierCardSelect }),
    db.listing.findMany({ where: publicListingWhere, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 8, select: listingCardSelect }),
    db.supplier.findMany({ where: publicSupplierWhere, orderBy: { createdAt: "desc" }, take: 4, select: supplierCardSelect }),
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

  return (
    <>
      {/* Hero */}
      <section className="blueprint relative overflow-hidden text-white">
        <div className="container-page relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-ink-400">The industrial marketplace for Egypt</p>
            <h1 className="h-display mt-5 max-w-3xl">
              Source directly from Egypt&apos;s <span className="text-signal">factories</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
              Search manufacturers, wholesalers and industrial service providers across all 27 governorates. Compare capabilities, send a request for quotation, and negotiate directly — no commission, no middlemen.
            </p>
            <div className="mt-10 max-w-2xl">
              <SearchBar />
              <p className="mt-3 text-xs text-ink-400">
                Try:{" "}
                {["HDPE crates", "Egyptian cotton yarn", "steel structures", "silica sand", "CNC machining"].map((t, i) => (
                  <span key={t}>{i > 0 && ", "}<Link href={`/products?q=${encodeURIComponent(t)}`} className="text-ink-200 underline decoration-ink-600 underline-offset-4 hover:decoration-white">{t}</Link></span>
                ))}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-700 bg-ink-700">
            {[
              [formatNumber(counts[0]), "Listed suppliers"],
              [formatNumber(counts[1]), "Verified by Supplya"],
              [formatNumber(counts[2]), "Products & services"],
              [formatNumber(counts[3]), "Governorates covered"],
            ].map(([v, l]) => (
              <div key={l} className="bg-ink-900 p-5">
                <dt className="text-xs text-ink-400">{l}</dt>
                <dd className="mt-2 font-mono text-3xl font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Industries</p>
            <h2 className="h-section mt-2">Browse by industry</h2>
          </div>
          <Link href="/categories" className="btn-ghost btn-sm hidden sm:inline-flex">All industries <Icon name="arrow" size={15} /></Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id} className="bg-white">
              <Link href={`/categories/${c.slug}`} className="group flex h-full items-start gap-3 p-4 transition-colors hover:bg-ink-50 sm:p-5">
                <Icon name={c.icon} size={22} className="mt-0.5 shrink-0 text-ink-500 group-hover:text-signal" />
                <span>
                  <span className="block text-sm font-medium leading-snug">{c.name}</span>
                  <span className="mt-1 block font-mono text-[11px] text-ink-400">{countByCat.get(c.id) || 0} suppliers</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured manufacturers */}
      {featured.length > 0 && (
        <section className="border-y border-ink-200 bg-ink-50">
          <div className="container-page py-20">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Featured manufacturers</p>
                <h2 className="h-section mt-2">Established producers ready for new buyers</h2>
              </div>
              <Link href="/suppliers" className="btn-ghost btn-sm hidden sm:inline-flex">Directory <Icon name="arrow" size={15} /></Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {featured.map((s) => <SupplierFeatureCard key={s.id} s={toCard(s)} />)}
            </div>
            <p className="mt-4 text-xs text-ink-500">Featured placements are sponsored by Premium members.</p>
          </div>
        </section>
      )}

      {/* Popular products */}
      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Popular products</p>
            <h2 className="h-section mt-2">What buyers are looking at</h2>
          </div>
          <Link href="/products" className="btn-ghost btn-sm hidden sm:inline-flex">All products <Icon name="arrow" size={15} /></Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {popular.map((l) => <ListingCard key={l.id} l={l} />)}
        </div>
      </section>

      {/* How it works / RFQ */}
      <section className="border-y border-ink-200">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Request for quotation</p>
            <h2 className="h-section mt-2">Describe what you need. Let factories come to you.</h2>
            <p className="mt-4 text-ink-600">Post one RFQ and it reaches relevant manufacturers in that industry. Compare quotes in your dashboard and reply to the ones that fit.</p>
            <Link href="/rfq/new" className="btn-primary mt-8">Post an RFQ <Icon name="arrow" size={16} /></Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 sm:grid-cols-3">
            {[
              ["01", "Describe", "Product, quantity, specs, deadline and drawings."],
              ["02", "Match", "Sent to suppliers in the right industry, plus any supplier you chose."],
              ["03", "Negotiate", "Suppliers quote directly. You deal with them, not with us."],
            ].map(([n, t, b]) => (
              <li key={n} className="bg-white p-6">
                <span className="font-mono text-xs text-signal">{n}</span>
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-2 text-sm text-ink-600">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Verified suppliers */}
      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Verified suppliers</p>
            <h2 className="h-section mt-2">Checked by the Supplya team</h2>
            <p className="mt-2 max-w-xl text-sm text-ink-600">Verification confirms commercial registration and an on-site or video facility check. Only Supplya administrators can grant it.</p>
          </div>
          <Link href="/suppliers?verified=1" className="btn-ghost btn-sm hidden sm:inline-flex">All verified <Icon name="arrow" size={15} /></Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {verified.map((s) => <SupplierCard key={s.id} s={toCard(s)} />)}
        </div>
      </section>

      {/* Featured industries + recently added */}
      <section className="border-t border-ink-200 bg-ink-50">
        <div className="container-page grid gap-14 py-20 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Featured industries</p>
            <h2 className="h-section mt-2">Where Egypt manufactures at scale</h2>
            <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
              {featuredIndustries.map((c) => (
                <li key={c.id}>
                  <Link href={`/categories/${c.slug}`} className="group flex items-center gap-4 py-4">
                    <Icon name={c.icon} size={24} className="text-ink-400 group-hover:text-signal" />
                    <span className="flex-1">
                      <span className="block font-medium group-hover:underline">{c.name}</span>
                      <span className="block text-sm text-ink-500">{c.description}</span>
                    </span>
                    <Icon name="arrow" size={16} className="text-ink-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Recently added</p>
            <h2 className="h-section mt-2">New on Supplya</h2>
            <ul className="mt-8 space-y-3">
              {recent.map((s) => (
                <li key={s.id}>
                  <Link href={`/suppliers/${s.slug}`} className="card flex items-center gap-4 p-4 hover:border-ink-400">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-ink-900 font-mono text-sm font-semibold text-white">{s.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{s.name}</span>
                      <span className="block truncate text-xs text-ink-500">{s.industry.name} · {s.governorate}</span>
                    </span>
                    {s.verified && <Icon name="verified" size={18} className="text-ok" />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="container-page py-20">
        <p className="eyebrow">Egyptian industry</p>
        <h2 className="h-section mt-2 max-w-2xl">A manufacturing base between three continents</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-ink-200 bg-ink-200 md:grid-cols-3">
          {INDUSTRY_FACTS.map((f) => (
            <div key={f.label} className="bg-white p-6">
              <p className="font-mono text-4xl font-semibold tabular-nums">{f.value}</p>
              <p className="mt-2 font-medium">{f.label}</p>
              <p className="mt-1 text-xs text-ink-500">{f.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Join CTA */}
      <section className="container-page">
        <div className="blueprint grid gap-8 rounded-md px-8 py-14 text-white sm:px-12 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-ink-400">For manufacturers</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Put your factory in front of buyers who are ready to order.</h2>
            <p className="mt-4 max-w-xl text-ink-300">Create a free profile, list your products and receive RFQs and inquiries directly. Upgrade for industry-wide leads, analytics and featured placement.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/register?type=supplier" className="btn-primary">Join Supplya — free</Link>
            <Link href="/pricing" className="btn border border-ink-600 text-white hover:border-ink-400">See plans</Link>
          </div>
        </div>
      </section>
    </>
  );
}
