import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/cards";
import { FilterPanel, SortLinks, buildHref } from "@/components/filters";
import { SearchBar } from "@/components/search-bar";
import { EmptyState, Pagination } from "@/components/ui";
import { GOVERNORATES, MOQ_FILTERS } from "@/lib/constants";
import { activeCategories, first, searchListings } from "@/lib/queries";
import { getI18n } from "@/i18n/server";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const q = first((await searchParams).q);
  const { t } = await getI18n();
  return { title: q ? t("prod.titleQ", { q }) : t("prod.metaTitle"), description: t("prod.metaDesc"), alternates: { canonical: "/products" } };
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, L } = i;
  const params = {
    q: first(sp.q)?.slice(0, 100), category: first(sp.category), gov: first(sp.gov), type: first(sp.type), verified: first(sp.verified), moq: first(sp.moq), price: first(sp.price), sort: first(sp.sort),
  };
  const page = Number(first(sp.page)) || 1;
  const [categories, result] = await Promise.all([activeCategories(), searchListings({ ...params, page })]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="eyebrow">{t("prod.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{params.q ? t("prod.titleQ", { q: params.q }) : t("prod.title")}</h1>
        <div className="mt-6 max-w-3xl"><SearchBar defaultQuery={params.q} defaultScope="products" /></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label={t("c.filters")} className="lg:sticky lg:top-24 lg:self-start">
          <details className="card p-5" open>
            <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none lg:list-none">{t("c.filters")}</summary>
            <div className="mt-4">
              <FilterPanel
                action="/products"
                values={params}
                groups={[
                  { name: "category", label: t("flt.category"), options: categories.map((c) => ({ value: c.slug, label: L(c, "name") })) },
                  { name: "type", label: t("flt.listingType"), options: [{ value: "PRODUCT", label: t("flt.standard") }, { value: "SERVICE", label: t("flt.custom") }] },
                  { name: "gov", label: t("flt.supplierGov"), options: GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) })) },
                  { name: "moq", label: t("flt.moq"), options: MOQ_FILTERS.map((m) => ({ value: m, label: i.tk(`moqf.${m}`) ?? m })) },
                  { name: "price", label: t("flt.price"), options: [{ value: "listed", label: t("flt.priceListed") }] },
                  { name: "verified", label: t("flt.verification"), kind: "check", options: [{ value: "1", label: t("flt.verifiedOnly") }] },
                ]}
              />
            </div>
          </details>
        </aside>
        <section aria-label={t("c.search")}>
          <div className="mb-4 flex flex-col gap-3 border-b border-ink-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-600">{t("prod.count", { n: i.f.num(result.total) })}</p>
            <SortLinks base="/products" params={params} current={params.sort} options={[{ value: "", label: t("c.bestMatch") }, { value: "newest", label: t("c.newest") }, { value: "price", label: t("c.lowestPrice") }]} />
          </div>
          {result.items.length === 0 ? (
            <EmptyState title={t("prod.emptyT")} body={t("prod.emptyB")} action={<Link href="/rfq/new" className="btn-primary btn-sm">{t("c.postRfq")}</Link>} />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{result.items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => buildHref("/products", params, { page: String(p) })} />
        </section>
      </div>
    </div>
  );
}
