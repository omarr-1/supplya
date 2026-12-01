import type { Metadata } from "next";
import { SupplierCard } from "@/components/cards";
import { FilterPanel, SortLinks, buildHref } from "@/components/filters";
import { SearchBar } from "@/components/search-bar";
import { EmptyState, Pagination } from "@/components/ui";
import { GOVERNORATES, MOQ_FILTERS, SUPPLIER_TYPES } from "@/lib/constants";
import { activeCategories, expireLapsedSubscriptions, first, searchSuppliers, toCard } from "@/lib/queries";
import Link from "next/link";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const q = first(sp.q);
  const gov = first(sp.gov);
  const title = q ? `Suppliers for “${q}”` : gov ? `Manufacturers in ${gov}` : "Supplier directory — Egyptian manufacturers & factories";
  return { title, description: "Search and filter Egyptian manufacturers, factories and wholesalers by industry, governorate, supplier type, verification and MOQ.", alternates: { canonical: "/suppliers" } };
}

export default async function SuppliersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const params = {
    q: first(sp.q)?.slice(0, 100), industry: first(sp.industry), gov: first(sp.gov), type: first(sp.type), verified: first(sp.verified), moq: first(sp.moq), sort: first(sp.sort),
  };
  const page = Number(first(sp.page)) || 1;
  await expireLapsedSubscriptions();
  const [categories, result] = await Promise.all([activeCategories(), searchSuppliers({ ...params, page })]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="eyebrow">Supplier directory</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{params.q ? <>Suppliers matching “{params.q}”</> : "Find Egyptian suppliers"}</h1>
        <div className="mt-6 max-w-3xl"><SearchBar defaultQuery={params.q} defaultScope="suppliers" /></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <details className="card p-5 lg:open:block" open>
            <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none lg:list-none">Filters</summary>
            <div className="mt-4">
              <FilterPanel
                action="/suppliers"
                values={params}
                groups={[
                  { name: "industry", label: "Industry", options: categories.map((c) => ({ value: c.slug, label: c.name })) },
                  { name: "gov", label: "Governorate", options: GOVERNORATES.map((g) => ({ value: g, label: g })) },
                  { name: "type", label: "Supplier type", options: Object.entries(SUPPLIER_TYPES).map(([value, label]) => ({ value, label })) },
                  { name: "moq", label: "Minimum order", options: MOQ_FILTERS.map((m) => ({ value: m.value, label: m.label })) },
                  { name: "verified", label: "Verification", kind: "check", options: [{ value: "1", label: "Verified suppliers only" }] },
                ]}
              />
            </div>
          </details>
        </aside>
        <section aria-label="Results">
          <div className="mb-4 flex flex-col gap-3 border-b border-ink-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-600"><span className="font-mono font-semibold text-ink-900">{result.total}</span> supplier{result.total === 1 ? "" : "s"}</p>
            <SortLinks base="/suppliers" params={params} current={params.sort} options={[{ value: "", label: "Best match" }, { value: "newest", label: "Newest" }, { value: "name", label: "A–Z" }]} />
          </div>
          {result.items.length === 0 ? (
            <EmptyState title="No suppliers match these filters" body="Try a broader search, or post an RFQ and let suppliers come to you." action={<Link href="/rfq/new" className="btn-primary btn-sm">Post an RFQ</Link>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.items.map((s) => <SupplierCard key={s.id} s={toCard(s)} />)}
            </div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => buildHref("/suppliers", params, { page: String(p) })} />
        </section>
      </div>
    </div>
  );
}
