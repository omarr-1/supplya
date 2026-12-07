import type { Metadata } from "next";
import Link from "next/link";
import { ExpertCard } from "@/components/cards";
import { FilterPanel, buildHref } from "@/components/filters";
import { EmptyState, Pagination } from "@/components/ui";
import { Icon } from "@/components/icons";
import { EXPERT_AREAS, GOVERNORATES } from "@/lib/constants";
import { first, searchExperts } from "@/lib/queries";
import { getI18n } from "@/i18n/server";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("ex.metaTitle"), description: t("ex.metaDesc"), alternates: { canonical: "/experts" } };
}

export default async function ExpertsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t } = i;
  const params = { q: first(sp.q)?.slice(0, 100), area: first(sp.area), gov: first(sp.gov), lang: first(sp.lang), verified: first(sp.verified), free: first(sp.free) };
  const page = Number(first(sp.page)) || 1;
  const result = await searchExperts({ ...params, area: params.area && (EXPERT_AREAS as readonly string[]).includes(params.area) ? params.area : undefined, page });

  return (
    <div>
      <section className="border-b border-ink-800 bg-ink-900 text-white">
        <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-accent-300">{t("ex.eyebrow")}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t("ex.title")}</h1>
            <p className="mt-4 max-w-2xl text-ink-300">{t("ex.lede")}</p>
            <form action="/experts" method="get" role="search" className="mt-8 flex max-w-xl overflow-hidden rounded-md border border-ink-600 bg-white text-ink-900">
              <label htmlFor="ex-q" className="sr-only">{t("c.search")}</label>
              <input id="ex-q" name="q" defaultValue={params.q} placeholder={t("flt.area")} className="min-w-0 flex-1 px-4 py-3 text-[15px] focus:outline-none" />
              <button className="flex items-center gap-2 bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-700" type="submit"><Icon name="search" size={17} /> {t("c.search")}</button>
            </form>
          </div>
          <div className="rounded-md border border-ink-700 bg-ink-800 p-6">
            <Icon name="lifebuoy" size={28} className="text-accent-300" />
            <p className="mt-3 font-semibold">{t("ex.generalT")}</p>
            <p className="mt-1 text-sm text-ink-300">{t("ex.generalB")}</p>
            <Link href="/experts/request" className="btn-primary mt-5">{t("ex.generalCta")}</Link>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[260px_1fr]">
        <aside aria-label={t("c.filters")} className="lg:sticky lg:top-24 lg:self-start">
          <details className="card p-5" open>
            <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none lg:list-none">{t("c.filters")}</summary>
            <div className="mt-4">
              <FilterPanel
                action="/experts"
                values={params}
                groups={[
                  { name: "area", label: t("flt.area"), options: EXPERT_AREAS.map((a) => ({ value: a, label: i.area(a) })) },
                  { name: "gov", label: t("flt.gov"), options: GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) })) },
                  { name: "lang", label: t("flt.language"), options: [{ value: "ar", label: t("lang.ar") }, { value: "en", label: t("lang.en") }] },
                  { name: "verified", label: t("flt.verification"), kind: "check", options: [{ value: "1", label: t("flt.verifiedExperts") }] },
                  { name: "free", label: t("flt.freeConsult"), kind: "check", options: [{ value: "1", label: t("flt.freeConsult") }] },
                ]}
              />
            </div>
          </details>
        </aside>
        <section aria-label={t("c.search")}>
          <p className="mb-4 border-b border-ink-200 pb-4 text-sm text-ink-600">{t("ex.count", { n: i.f.num(result.total) })}</p>
          {result.items.length === 0 ? (
            <EmptyState title={t("ex.emptyT")} body={t("ex.emptyB")} action={<Link href="/experts/request" className="btn-primary btn-sm">{t("ex.generalCta")}</Link>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.items.map((e) => <ExpertCard key={e.id} e={e} />)}</div>
          )}
          <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => buildHref("/experts", params, { page: String(p) })} />
          <div className="card mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{t("ex.becomeT")}</p>
              <p className="mt-1 text-sm text-ink-600">{t("ex.becomeB")}</p>
            </div>
            <Link href="/register?type=expert" className="btn-dark shrink-0">{t("ex.becomeCta")}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
