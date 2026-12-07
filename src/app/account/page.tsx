import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { PageHeader, Stat, StatusBadge, EmptyState } from "@/components/ui";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("nav.myAccount") };
}

export default async function AccountHome() {
  const user = await requireRole("BUYER", "/account");
  const { t, f } = await getI18n();
  const [rfqs, openRfqs, quotes, saved, inquiries] = await Promise.all([
    db.rfq.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { _count: { select: { responses: true } } } }),
    db.rfq.count({ where: { buyerId: user.id, status: "OPEN" } }),
    db.rfqResponse.count({ where: { rfq: { buyerId: user.id } } }),
    db.favorite.count({ where: { userId: user.id } }),
    db.inquiry.count({ where: { buyerId: user.id } }),
  ]);
  return (
    <>
      <PageHeader eyebrow={t("acc.overview")} title={t("acc.welcome", { name: user.name.split(" ")[0] })} actions={<Link href="/rfq/new" className="btn-primary"><Icon name="plus" size={16} /> {t("acc.newRfq")}</Link>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label={t("acc.openRfqs")} value={f.num(openRfqs)} />
        <Stat label={t("acc.quotesReceived")} value={f.num(quotes)} />
        <Stat label={t("acc.conversations")} value={f.num(inquiries)} />
        <Stat label={t("acc.saved")} value={f.num(saved)} />
      </div>
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{t("acc.recentRfqs")}</h2>
          <Link href="/account/rfqs" className="btn-ghost btn-sm">{t("c.viewAll")}</Link>
        </div>
        {rfqs.length === 0 ? (
          <EmptyState title={t("acc.noRfqsT")} body={t("acc.noRfqsB")} action={<Link href="/rfq/new" className="btn-primary btn-sm">{t("c.postRfq")}</Link>} />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>{t("th.reference")}</th><th>{t("th.request")}</th><th>{t("th.quotes")}</th><th>{t("th.status")}</th><th>{t("th.posted")}</th></tr></thead>
              <tbody>
                {rfqs.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs" dir="ltr">{r.reference}</td>
                    <td><Link href={`/account/rfqs/${r.id}`} className="font-medium hover:underline" dir="auto">{r.title}</Link></td>
                    <td className="font-mono">{r._count.responses}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-ink-500">{f.date(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-4">
          <Icon name="lifebuoy" size={28} className="shrink-0 text-accent" />
          <div>
            <p className="font-semibold">{t("home.exp.title")}</p>
            <p className="mt-1 text-sm text-ink-600">{t("erq.emptyB")}</p>
          </div>
        </div>
        <Link href="/experts" className="btn-dark shrink-0">{t("home.exp.cta")}</Link>
      </section>
    </>
  );
}
