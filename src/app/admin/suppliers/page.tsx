import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ci, first } from "@/lib/queries";
import { PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { buildHref } from "@/components/filters";
import { SUPPLIER_STATUS } from "@/lib/constants";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.suppliers") };
}
const PER = 25;

export default async function AdminSuppliers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, f, L } = i;
  const params = { status: first(sp.status), q: first(sp.q)?.slice(0, 100), verified: first(sp.verified) };
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const where: Prisma.SupplierWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.verified === "1" ? { verified: true } : params.verified === "0" ? { verified: false } : {}),
    ...(params.q ? { OR: [{ name: ci(params.q) }, { nameAr: ci(params.q) }, { owner: { email: ci(params.q) } }, { governorate: ci(params.q) }] } : {}),
  };
  const [total, rows] = await Promise.all([
    db.supplier.count({ where }),
    db.supplier.findMany({
      where, orderBy: [{ createdAt: "desc" }], skip: (page - 1) * PER, take: PER,
      include: { owner: { select: { email: true, status: true } }, industry: true, subscription: { include: { plan: true } }, _count: { select: { listings: true } } },
    }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.suppliers")} description={t("ad.suppliersLede")} />
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" method="get">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="q">{t("c.search")}</label><input id="q" name="q" defaultValue={params.q} className="input" placeholder={t("ad.searchPh")} /></div>
        <div><label className="label" htmlFor="status">{t("ad.status")}</label>
          <select id="status" name="status" defaultValue={params.status ?? ""} className="input"><option value="">{t("c.all")}</option>{SUPPLIER_STATUS.map((s) => <option key={s} value={s}>{i.status(s)}</option>)}</select>
        </div>
        <div><label className="label" htmlFor="verified">{t("ad.verifiedFilter")}</label>
          <select id="verified" name="verified" defaultValue={params.verified ?? ""} className="input"><option value="">{t("c.any")}</option><option value="1">{t("ad.verifiedYes")}</option><option value="0">{t("ad.verifiedNo")}</option></select>
        </div>
        <button className="btn-dark" type="submit">{t("c.filter")}</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>{t("th.supplier")}</th><th>{t("c.industry")}</th><th>{t("th.plan")}</th><th>{t("th.listings")}</th><th>{t("th.status")}</th><th>{t("th.verified")}</th><th>{t("th.joined")}</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link href={`/admin/suppliers/${s.id}`} className="font-medium hover:underline">{L(s, "name")}</Link>
                  <p className="text-xs text-ink-500">{s.owner.email} · {i.gov(s.governorate)}{s.owner.status !== "ACTIVE" ? ` · ${t("ad.accSuspended")}` : ""}</p>
                </td>
                <td className="text-ink-600">{L(s.industry, "name")}</td>
                <td>{s.subscription ? L(s.subscription.plan, "name") : "—"}{s.featured && <span className="tag ms-1 bg-accent-50 text-accent-700">{t("ad.featuredTag")}</span>}</td>
                <td className="font-mono">{s._count.listings}</td>
                <td><StatusBadge status={s.status} /></td>
                <td>{s.verified ? <span className="tag bg-ok-100 text-ok">{t("c.yes")}</span> : <span className="text-ink-400">{t("c.no")}</span>}</td>
                <td className="whitespace-nowrap text-ink-500">{f.date(s.createdAt)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-ink-500">{t("ad.noSuppliers")}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => buildHref("/admin/suppliers", params, { page: String(p) })} />
    </>
  );
}
