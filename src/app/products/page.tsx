import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/cards";
import { FilterPanel, SortLinks, buildHref } from "@/components/filters";
import { SearchBar } from "@/components/search-bar";
import { EmptyState, Pagination } from "@/components/ui";
import { GOVERNORATES, MOQ_FILTERS } from "@/lib/constants";
import { activeCategories, first, searchListings } from "@/lib/queries";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const q = first((await searchParams).q);
  return {
    title: q ? `“${q}” — products from Egyptian manufacturers` : "Products & manufacturing services",
    description: "Browse products and custom manufacturing services from Egyptian factories. Filter by category, governorate, MOQ and price.",
    alternates: { canonical: "/products" },
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const params = {
    q: first(sp.q)?.slice(0, 100), category: first(sp.category), gov: first(sp.gov), type: first(sp.type), verified: first(sp.verified), moq: first(sp.moq), price: first(sp.price), sort: first(sp.sort),
  };
  const page = Number(first(sp.page)) || 1;
  const [categories, result] = await Promise.all([activeCategories(), searchListings({ ...params, page })]);

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <p className="eyebrow">Products & services</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{params.q ? <>Results for “{params.q}”</> : "Browse products"}</h1>
        <div className="mt-6 max-w-3xl"><SearchBar defaultQuery={params.q} defaultScope="products" /></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <details className="card p-5" open>
            <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none lg:list-none">Filters</summary>
            <div className="mt-4">
              <FilterPanel
                action="/products"
                values={params}
                groups={[
                  { name: "category", label: "Category", options: categories.map((c) => ({ value: c.slug, label: c.name })) },
                  { name: "type", label: "Listing type", options: [{ value: "PRODUCT", label: "Standard products" }, { value: "SERVICE", label: "Custom manufacturing" }] },
                  { name: "gov", label: "Supplier governorate", options: GOVERNORATES.map((g) => ({ value: g, label: g })) },
                  { name: "moq", label: "Minimum order", options: MOQ_FILTERS.map((m) => ({ value: m.value, label: m.label })) },
                  { name: "price", label: "Price", options: [{ value: "listed", label: "Shows a price" }] },
                  { name: "verified", label: "Verification", kind: "check", options: [{ value: "1", label: "Verified suppliers only" }] },
                ]}
              />
            </div>
          </details>
        </aside>
        <section aria-label="Results">
          <div className="mb-4 flex flex-col gap-3 border-b border-ink-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-600"><span className="font-mono font-semibold text-ink-900">{result.total}</span> listing{result.total === 1 ? "" : "s"}</p>
            <SortLinks base="/products" params={params} current={params.sort} options={[{ value: "", label: "Best match" }, { value: "newest", label: "Newest" }, { value: "price", label: "Lowest price" }]} />
          </div>
          {result.items.length === 0 ? (
            <EmptyState title="No listings match" body="Broaden your search, or post an RFQ so manufacturers can quote on exactly what you need." action={<Link href="/rfq/new" className="btn-primary btn-sm">Post an RFQ</Link>} />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {result.items.map((l) => <ListingCard key={l.id} l={l} />)}
            </div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => buildHref("/products", params, { page: String(p) })} />
        </section>
      </div>
    </div>
  );
}
