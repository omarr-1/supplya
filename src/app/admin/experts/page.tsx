import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ci, first } from "@/lib/queries";
import { PageHeader, StatusBadge, SupplierLogo } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { setExpertStatusAction, toggleExpertVerifiedAction } from "@/app/actions/experts";
import { SUPPLIER_STATUS } from "@/lib/constants";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.experts") };
}

export default async function AdminExperts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, f, L } = i;
  const params = { status: first(sp.status), q: first(sp.q)?.slice(0, 100) };
  const where: Prisma.ExpertWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.q ? { OR: [{ name: ci(params.q) }, { headline: ci(params.q) }, { owner: { email: ci(params.q) } }] } : {}),
  };
  const experts = await db.expert.findMany({
    where, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100,
    include: { owner: { select: { email: true, status: true } }, _count: { select: { requests: true } } },
  });
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.experts")} description={t("ad.expertsLede")} />
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" method="get">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="q">{t("c.search")}</label><input id="q" name="q" defaultValue={params.q} className="input" /></div>
        <div><label className="label" htmlFor="status">{t("ad.status")}</label>
          <select id="status" name="status" defaultValue={params.status ?? ""} className="input"><option value="">{t("c.all")}</option>{SUPPLIER_STATUS.map((s) => <option key={s} value={s}>{i.status(s)}</option>)}</select>
        </div>
        <button className="btn-dark" type="submit">{t("c.filter")}</button>
      </form>
      {experts.length === 0 ? (
        <p className="card hatch p-10 text-center text-sm text-ink-500">{t("ad.noExperts")}</p>
      ) : (
        <ul className="space-y-4">
          {experts.map((e) => (
            <li key={e.id} className="card p-5">
              <div className="flex flex-col gap-5 lg:flex-row">
                <div className="flex min-w-0 flex-1 gap-4">
                  <SupplierLogo name={e.name} url={e.avatarUrl} size={52} className="rounded-full" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {e.status === "APPROVED" ? <Link href={`/experts/${e.slug}`} className="font-semibold hover:underline">{e.name}</Link> : <span className="font-semibold">{e.name}</span>}
                      <StatusBadge status={e.status} />
                      {e.verified && <span className="tag bg-ok-100 text-ok">{t("c.verified")}</span>}
                    </div>
                    <p className="mt-0.5 text-sm text-ink-600">{L(e, "headline")}</p>
                    <p className="mt-1 text-xs text-ink-500">{e.owner.email} · {i.gov(e.governorate)} · {t("th.joined")} {f.date(e.createdAt)} · {t("xd.requests")}: {e._count.requests}{e.owner.status !== "ACTIVE" ? ` · ${t("ad.accSuspended")}` : ""}</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">{e.specialties.split(",").filter(Boolean).map((a) => <li key={a} className="chip">{i.area(a)}</li>)}</ul>
                    {e.statusNote && <p className="mt-2 text-xs text-red-700">{t("ad.note", { n: e.statusNote })}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-3 lg:w-72">
                  <form action={setExpertStatusAction} className="space-y-2">
                    <input type="hidden" name="expertId" value={e.id} />
                    <input name="note" className="input" maxLength={300} placeholder={t("ad.notePh")} aria-label={t("ad.noteLabel")} />
                    <div className="flex flex-wrap gap-2">
                      {e.status !== "APPROVED" && <SubmitButton className="btn-primary btn-sm" name="status" value="APPROVED">{t("ad.approve")}</SubmitButton>}
                      {e.status !== "REJECTED" && e.status !== "SUSPENDED" && <SubmitButton className="btn-outline btn-sm" name="status" value="REJECTED">{t("ad.reject")}</SubmitButton>}
                      {e.status !== "SUSPENDED" && <SubmitButton className="btn-danger btn-sm" name="status" value="SUSPENDED">{t("ad.suspend")}</SubmitButton>}
                    </div>
                  </form>
                  <form action={toggleExpertVerifiedAction}>
                    <input type="hidden" name="expertId" value={e.id} />
                    <SubmitButton className={e.verified ? "btn-outline btn-sm w-full" : "btn-dark btn-sm w-full"}>{e.verified ? t("ad.unverify") : t("ad.verify")}</SubmitButton>
                    <p className="mt-1 text-[11px] text-ink-500">{t("ad.verifyExpertHint")}</p>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
