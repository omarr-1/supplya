import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ci, first } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { Notice, PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { setUserStatusAction } from "@/app/actions/admin";
import { buildHref } from "@/components/filters";

export const metadata = { title: "Users — Admin" };
const PER = 30;

export default async function AdminUsers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireRole("ADMIN");
  const sp = await searchParams;
  const params = { role: first(sp.role), q: first(sp.q)?.slice(0, 100) };
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const where: Prisma.UserWhereInput = {
    ...(params.role ? { role: params.role } : {}),
    ...(params.q ? { OR: [{ name: ci(params.q) }, { email: ci(params.q) }, { company: ci(params.q) }] } : {}),
  };
  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { supplier: { select: { id: true, name: true } }, _count: { select: { rfqs: true } } } }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Admin" title="Users" description="Suspended users cannot sign in; a suspended supplier owner's profile is hidden from the public." />
      {first(sp.error) === "self" && <div className="mb-4"><Notice tone="error">You can&apos;t suspend your own account.</Notice></div>}
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" method="get">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={params.q} className="input" placeholder="Name, email, company" /></div>
        <div><label className="label" htmlFor="role">Role</label>
          <select id="role" name="role" defaultValue={params.role ?? ""} className="input"><option value="">All</option><option value="BUYER">Buyer</option><option value="SUPPLIER">Supplier</option><option value="ADMIN">Admin</option></select>
        </div>
        <button className="btn-dark" type="submit">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>User</th><th>Role</th><th>Company</th><th>RFQs</th><th>Status</th><th>Joined</th><th>Last sign-in</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><p className="font-medium">{u.name}</p><p className="text-xs text-ink-500">{u.email}</p></td>
                <td className="font-mono text-xs">{u.role.toLowerCase()}</td>
                <td>{u.supplier ? <Link href={`/admin/suppliers/${u.supplier.id}`} className="link">{u.supplier.name}</Link> : u.company ?? "—"}</td>
                <td className="font-mono">{u._count.rfqs}</td>
                <td><StatusBadge status={u.status} /></td>
                <td className="whitespace-nowrap text-ink-500">{formatDate(u.createdAt)}</td>
                <td className="whitespace-nowrap text-ink-500">{formatDate(u.lastLoginAt)}</td>
                <td>
                  {u.id !== me.id && (
                    <form action={setUserStatusAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="back" value={buildHref("/admin/users", params, { page: page > 1 ? String(page) : undefined })} />
                      <ConfirmButton message={u.status === "ACTIVE" ? `Suspend ${u.email}?` : `Reactivate ${u.email}?`} className={u.status === "ACTIVE" ? "btn-danger btn-sm" : "btn-outline btn-sm"}>
                        {u.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                      </ConfirmButton>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => buildHref("/admin/users", params, { page: String(p) })} />
    </>
  );
}
