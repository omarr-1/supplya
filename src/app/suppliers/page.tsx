import type { Metadata } from "next";
import Link from "next/link";
import { SupplierCard } from "@/components/cards";
import { FilterPanel, SortLinks, buildHref } from "@/components/filters";
import { SearchBar } from "@/components/search-bar";
import { EmptyState, Pagination } from "@/components/ui";
import { GOVERNORATES, MOQ_FILTERS, SUPPLIER_TYPE_KEYS } from "@/lib/constants";
import { activeCategories, expireLapsedSubscriptions, first, searchSuppliers, toCard } from "@/lib/queries";
import { getI18n } from "@/i18n/server";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const i = await getI18n();
  const q = first(sp.q);
  const gov = first(sp.gov);
  const title = q ? i.t("dir.titleQ", { q }) : gov ? i.t("dir.metaGov", { gov: i.gov(gov) }) : i.t("dir.metaTitle");
  return { title, description: i.t("dir.metaDesc"), alternates: { canonical: "/suppliers" } };
}

export default async function SuppliersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, L } = i;
  const params = {
    q: first(sp.q)?.slice(0, 100), industry: first(sp.industry), gov: first(sp.gov), type: first(sp.type), verified: first(sp.verified), moq: first(sp.moq), sort: first(sp.sort),
  };
  const page = Number(first(sp.page)) || 1;
  await expireLapsedSubscriptions();
  const [categories, result] = await Promise.all([activeCategories(), searchSuppliers({ ...params, page })]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="eyebrow">{t("dir.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{params.q ? t("dir.titleQ", { q: params.q }) : t("dir.title")}</h1>
        <div className="mt-6 max-w-3xl"><SearchBar defaultQuery={params.q} defaultScope="suppliers" /></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label={t("c.filters")} className="lg:sticky lg:top-24 lg:self-start">
          <details className="card p-5" open>
            <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none lg:list-none">{t("c.filters")}</summary>
            <div className="mt-4">
              <FilterPanel
                action="/suppliers"
                values={params}
                groups={[
                  { name: "industry", label: t("flt.industry"), options: categories.map((c) => ({ value: c.slug, label: L(c, "name") })) },
                  { name: "gov", label: t("flt.gov"), options: GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) })) },
                  { name: "type", label: t("flt.type"), options: SUPPLIER_TYPE_KEYS.map((k) => ({ value: k, label: i.stype(k) })) },
                  { name: "moq", label: t("flt.moq"), options: MOQ_FILTERS.map((m) => ({ value: m, label: i.tk(`moqf.${m}`) ?? m })) },
                  { name: "verified", label: t("flt.verification"), kind: "check", options: [{ value: "1", label: t("flt.verifiedOnly") }] },
                ]}
              />
            </div>
          </details>
        </aside>
        <section aria-label={t("c.search")}>
          <div className="mb-4 flex flex-col gap-3 border-b border-ink-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-600">{t("dir.count", { n: i.f.num(result.total) })}</p>
            <SortLinks base="/suppliers" params={params} current={params.sort} options={[{ value: "", label: t("c.bestMatch") }, { value: "newest", label: t("c.newest") }, { value: "name", label: t("c.az") }]} />
          </div>
          {result.items.length === 0 ? (
            <EmptyState title={t("dir.emptyT")} body={t("dir.emptyB")} action={<Link href="/rfq/new" className="btn-primary btn-sm">{t("c.postRfq")}</Link>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.items.map((s) => <SupplierCard key={s.id} s={toCard(s)} />)}</div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => buildHref("/suppliers", params, { page: String(p) })} />
        </section>
      </div>
    </div>
  );
}
