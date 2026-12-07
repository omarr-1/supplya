import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.rfqs") };
}

export default async function SupplierRfqs() {
  const { supplier } = await requireSupplier();
  const { t, f, L } = await getI18n();
  const ent = entitlementsFromSub(supplier.subscription);
  const items = await db.rfqRecipient.findMany({
    where: { supplierId: supplier.id, rfq: { status: { not: "REMOVED" } } },
    orderBy: { createdAt: "desc" },
    include: { rfq: { include: { category: true, responses: { where: { supplierId: supplier.id }, select: { id: true } } } } },
  });
  return (
    <>
      <PageHeader
        eyebrow={t("sd.rfqs")}
        title={t("srfq.title")}
        description={ent.categoryLeads ? t("srfq.ledeLeads") : t("srfq.ledeDirect")}
        actions={!ent.categoryLeads ? <Link href="/supplier/subscription" className="btn-dark">{t("srfq.getLeads")}</Link> : undefined}
      />
      {items.length === 0 ? (
        <EmptyState title={t("srfq.emptyT")} body={t("srfq.emptyB")} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.request")}</th><th>{t("th.quantity")}</th><th>{t("th.neededBy")}</th><th>{t("th.source")}</th><th>{t("th.yourQuote")}</th><th>{t("th.status")}</th><th>{t("th.received")}</th></tr></thead>
            <tbody>
              {items.map(({ rfq, viewedAt, direct, createdAt, id }) => (
                <tr key={id}>
                  <td>
                    <Link href={`/supplier/rfqs/${rfq.id}`} className={`hover:underline ${viewedAt ? "font-medium" : "font-semibold"}`} dir="auto">{rfq.title}</Link>
                    {!viewedAt && <span className="tag ms-2 bg-accent text-white">{t("c.new")}</span>}
                    <p className="font-mono text-[11px] text-ink-500">{rfq.reference} · {L(rfq.category, "name")}</p>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{f.num(rfq.quantity)} {f.unit(rfq.unit)}</td>
                  <td className="whitespace-nowrap">{f.date(rfq.deadline)}</td>
                  <td>{direct ? <span className="tag bg-ink-900 text-white">{t("srfq.direct")}</span> : <span className="tag bg-ink-100 text-ink-600">{t("srfq.lead")}</span>}</td>
                  <td>{rfq.responses.length ? <span className="tag bg-ok-100 text-ok">{t("srfq.sent")}</span> : <span className="text-ink-400">—</span>}</td>
                  <td><StatusBadge status={rfq.status} /></td>
                  <td className="whitespace-nowrap text-ink-500">{f.date(createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
