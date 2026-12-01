import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ci, first } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { buildHref } from "@/components/filters";

export const metadata = { title: "Suppliers — Admin" };
const PER = 25;

export default async function AdminSuppliers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const params = { status: first(sp.status), q: first(sp.q)?.slice(0, 100), verified: first(sp.verified) };
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const where: Prisma.SupplierWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.verified === "1" ? { verified: true } : params.verified === "0" ? { verified: false } : {}),
    ...(params.q ? { OR: [{ name: ci(params.q) }, { owner: { email: ci(params.q) } }, { governorate: ci(params.q) }] } : {}),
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
      <PageHeader eyebrow="Admin" title="Suppliers" description="Approve, reject, suspend, verify and edit supplier profiles." />
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" method="get">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={params.q} className="input" placeholder="Name, email, governorate" /></div>
        <div><label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={params.status ?? ""} className="input"><option value="">All</option>{["PENDING", "APPROVED", "REJECTED", "SUSPENDED"].map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}</select>
        </div>
        <div><label className="label" htmlFor="verified">Verified</label>
          <select id="verified" name="verified" defaultValue={params.verified ?? ""} className="input"><option value="">Any</option><option value="1">Verified</option><option value="0">Not verified</option></select>
        </div>
        <button className="btn-dark" type="submit">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>Supplier</th><th>Industry</th><th>Plan</th><th>Listings</th><th>Status</th><th>Verified</th><th>Joined</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link href={`/admin/suppliers/${s.id}`} className="font-medium hover:underline">{s.name}</Link>
                  <p className="text-xs text-ink-500">{s.owner.email} · {s.governorate}{s.owner.status !== "ACTIVE" ? " · account suspended" : ""}</p>
                </td>
                <td className="text-ink-600">{s.industry.name}</td>
                <td>{s.subscription?.plan.name ?? "—"}{s.featured && <span className="ml-1 tag bg-signal-50 text-signal-700">featured</span>}</td>
                <td className="font-mono">{s._count.listings}</td>
                <td><StatusBadge status={s.status} /></td>
                <td>{s.verified ? <span className="tag bg-ok-100 text-ok">yes</span> : <span className="text-ink-400">no</span>}</td>
                <td className="whitespace-nowrap text-ink-500">{formatDate(s.createdAt)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-ink-500">No suppliers match.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => buildHref("/admin/suppliers", params, { page: String(p) })} />
    </>
  );
}
