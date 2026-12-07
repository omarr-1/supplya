import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ci, first } from "@/lib/queries";
import { Notice, PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { setUserStatusAction } from "@/app/actions/admin";
import { buildHref } from "@/components/filters";
import { ROLES } from "@/lib/constants";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.users") };
}
const PER = 30;

export default async function AdminUsers({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireRole("ADMIN");
  const sp = await searchParams;
  const i = await getI18n();
  const { t, f, L } = i;
  const params = { role: first(sp.role), q: first(sp.q)?.slice(0, 100) };
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const where: Prisma.UserWhereInput = {
    ...(params.role ? { role: params.role } : {}),
    ...(params.q ? { OR: [{ name: ci(params.q) }, { email: ci(params.q) }, { company: ci(params.q) }] } : {}),
  };
  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { supplier: { select: { id: true, name: true, nameAr: true } }, expert: { select: { id: true, name: true } }, _count: { select: { rfqs: true } } } }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.users")} description={t("ad.usersLede")} />
      {first(sp.error) === "self" && <div className="mb-4"><Notice tone="error">{t("ad.selfErr")}</Notice></div>}
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" method="get">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="q">{t("c.search")}</label><input id="q" name="q" defaultValue={params.q} className="input" placeholder={t("ad.usersPh")} /></div>
        <div><label className="label" htmlFor="role">{t("th.role")}</label>
          <select id="role" name="role" defaultValue={params.role ?? ""} className="input"><option value="">{t("c.all")}</option>{ROLES.map((r) => <option key={r} value={r}>{i.role(r)}</option>)}</select>
        </div>
        <button className="btn-dark" type="submit">{t("c.filter")}</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>{t("th.user")}</th><th>{t("th.role")}</th><th>{t("th.company")}</th><th>{t("th.rfq")}</th><th>{t("th.status")}</th><th>{t("th.joined")}</th><th>{t("th.lastSignIn")}</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><p className="font-medium">{u.name}</p><p className="text-xs text-ink-500">{u.email}</p></td>
                <td className="text-xs">{i.role(u.role)}</td>
                <td>{u.supplier ? <Link href={`/admin/suppliers/${u.supplier.id}`} className="link">{L(u.supplier, "name")}</Link> : u.expert ? <Link href="/admin/experts" className="link">{u.expert.name}</Link> : u.company ?? "—"}</td>
                <td className="font-mono">{u._count.rfqs}</td>
                <td><StatusBadge status={u.status} /></td>
                <td className="whitespace-nowrap text-ink-500">{f.date(u.createdAt)}</td>
                <td className="whitespace-nowrap text-ink-500">{f.date(u.lastLoginAt)}</td>
                <td>
                  {u.id !== me.id && (
                    <form action={setUserStatusAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="back" value={buildHref("/admin/users", params, { page: page > 1 ? String(page) : undefined })} />
                      <ConfirmButton message={u.status === "ACTIVE" ? t("ad.suspendConfirm", { n: u.email }) : t("ad.reactivateConfirm", { n: u.email })} className={u.status === "ACTIVE" ? "btn-danger btn-sm" : "btn-outline btn-sm"}>
                        {u.status === "ACTIVE" ? t("ad.suspend") : t("ad.reactivate")}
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
