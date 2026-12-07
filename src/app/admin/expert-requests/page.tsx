import Link from "next/link";
import { db } from "@/lib/db";
import { publicExpertWhere } from "@/lib/queries";
import { PageHeader, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { assignExpertRequestAction } from "@/app/actions/experts";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.erTitle") };
}

export default async function AdminExpertRequests() {
  const i = await getI18n();
  const { t, f } = i;
  const [queue, all, experts] = await Promise.all([
    db.expertRequest.findMany({ where: { status: "NEW", expertId: null }, orderBy: { createdAt: "asc" }, include: { requester: { select: { name: true, email: true } } } }),
    db.expertRequest.findMany({ orderBy: { updatedAt: "desc" }, take: 50, include: { requester: { select: { name: true } }, expert: { select: { name: true, slug: true } } } }),
    db.expert.findMany({ where: publicExpertWhere, orderBy: [{ verified: "desc" }, { name: "asc" }], select: { id: true, name: true, specialties: true } }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.erTitle")} description={t("ad.erLede")} />
      <section>
        <h2 className="mb-3 font-semibold">{t("ad.erQueue", { n: queue.length })}</h2>
        {queue.length === 0 ? (
          <p className="card hatch p-6 text-sm text-ink-500">{t("ad.erQueueNone")}</p>
        ) : (
          <ul className="space-y-3">
            {queue.map((r) => {
              const matching = experts.filter((e) => e.specialties.split(",").includes(r.area));
              const others = experts.filter((e) => !e.specialties.split(",").includes(r.area));
              return (
                <li key={r.id} className="card p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/admin/expert-requests/${r.id}`} className="font-semibold hover:underline" dir="auto">{r.title}</Link>
                        <span className="chip">{i.area(r.area)}</span>
                        <span className="tag bg-amber-100 text-amber-800">{i.tk(`urg.${r.urgency}`)}</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">{r.reference} · {r.businessName} · {r.requester.name} ({i.role(r.requesterType)}) · {f.ago(r.createdAt)}</p>
                      <p className="mt-2 line-clamp-2 text-sm text-ink-700" dir="auto">{r.description}</p>
                      {r.declineNote && <p className="mt-1 text-xs text-red-700">{t("ad.erDeclinedNote", { n: r.declineNote })}</p>}
                    </div>
                    <form action={assignExpertRequestAction} className="flex shrink-0 gap-2 lg:w-80">
                      <input type="hidden" name="requestId" value={r.id} />
                      {experts.length === 0 ? (
                        <p className="text-xs text-ink-500">{t("ad.erNoExperts")}</p>
                      ) : (
                        <>
                          <select name="expertId" className="input" aria-label={t("ad.erAssignAria")} required defaultValue={matching[0]?.id ?? ""}>
                            {matching.length > 0 && <optgroup label={t("ad.erMatch", { n: i.area(r.area) })}>{matching.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>}
                            {others.length > 0 && <optgroup label={t("c.all")}>{others.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>}
                          </select>
                          <SubmitButton className="btn-primary btn-sm shrink-0">{t("ad.erAssign")}</SubmitButton>
                        </>
                      )}
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="mt-10">
        <h2 className="mb-3 font-semibold">{t("ad.erAll")}</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.request")}</th><th>{t("th.area")}</th><th>{t("th.requester")}</th><th>{t("th.expert")}</th><th>{t("th.status")}</th><th>{t("th.updated")}</th></tr></thead>
            <tbody>
              {all.map((r) => (
                <tr key={r.id}>
                  <td><Link href={`/admin/expert-requests/${r.id}`} className="font-medium hover:underline" dir="auto">{r.title}</Link><p className="font-mono text-[11px] text-ink-500">{r.reference}</p></td>
                  <td className="text-ink-600">{i.area(r.area)}</td>
                  <td>{r.requester.name}<span className="block text-xs text-ink-500">{r.businessName}</span></td>
                  <td>{r.expert ? <Link href={`/experts/${r.expert.slug}`} className="link">{r.expert.name}</Link> : <span className="text-ink-500">{t("ad.erGeneral")}</span>}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="whitespace-nowrap text-ink-500">{f.ago(r.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
