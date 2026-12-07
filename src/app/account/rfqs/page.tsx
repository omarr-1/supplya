import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("acc.rfqs") };
}

export default async function BuyerRfqs() {
  const user = await requireRole("BUYER", "/account/rfqs");
  const { t, f, L } = await getI18n();
  const rfqs = await db.rfq.findMany({
    where: { buyerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { category: true, _count: { select: { responses: true, recipients: true } }, responses: { where: { readByBuyer: false }, select: { id: true } } },
  });
  return (
    <>
      <PageHeader eyebrow={t("sd.rfqs")} title={t("acc.rfqsTitle")} actions={<Link href="/rfq/new" className="btn-primary"><Icon name="plus" size={16} /> {t("acc.newRfq")}</Link>} />
      {rfqs.length === 0 ? (
        <EmptyState title={t("acc.noRfqsT")} body={t("acc.noRfqsB")} action={<Link href="/rfq/new" className="btn-primary btn-sm">{t("c.postRfq")}</Link>} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.reference")}</th><th>{t("th.request")}</th><th>{t("th.quantity")}</th><th>{t("th.sentTo")}</th><th>{t("th.quotes")}</th><th>{t("th.status")}</th><th>{t("th.posted")}</th></tr></thead>
            <tbody>
              {rfqs.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-xs" dir="ltr">{r.reference}</td>
                  <td>
                    <Link href={`/account/rfqs/${r.id}`} className="font-medium hover:underline" dir="auto">{r.title}</Link>
                    <p className="text-xs text-ink-500">{L(r.category, "name")}</p>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{f.num(r.quantity)} {f.unit(r.unit)}</td>
                  <td className="font-mono">{r._count.recipients}</td>
                  <td className="whitespace-nowrap font-mono">
                    {r._count.responses}
                    {r.responses.length > 0 && <span className="tag ms-2 bg-accent text-white">{t("acc.nNew", { n: r.responses.length })}</span>}
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="whitespace-nowrap text-ink-500">{f.date(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
