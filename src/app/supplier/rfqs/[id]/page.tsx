import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { Notice, PageHeader, StatusBadge } from "@/components/ui";
import { RfqDetails } from "@/components/rfq-details";
import { getI18n } from "@/i18n/server";
import { QuoteForm } from "./quote-form";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("th.rfq") };
}

export default async function SupplierRfqDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supplier } = await requireSupplier();
  const { t, f } = await getI18n();
  // Authorization: only suppliers that received this RFQ can see it.
  const recipient = await db.rfqRecipient.findUnique({
    where: { rfqId_supplierId: { rfqId: id, supplierId: supplier.id } },
    include: { rfq: { include: { category: true, attachments: true, responses: { where: { supplierId: supplier.id } } } } },
  });
  if (!recipient || recipient.rfq.status === "REMOVED") notFound();
  if (!recipient.viewedAt) await db.rfqRecipient.update({ where: { id: recipient.id }, data: { viewedAt: new Date() } });
  const { rfq } = recipient;
  const mine = rfq.responses[0];
  return (
    <>
      <PageHeader eyebrow={rfq.reference} title={rfq.title} description={t("srfq.receivedOn", { date: f.date(recipient.createdAt), n: recipient.direct ? t("sd.sentDirect") : t("srfq.lead") })} actions={<StatusBadge status={rfq.status} />} />
      <RfqDetails rfq={rfq} showContact />
      <section className="card mt-8 p-6">
        <h2 className="font-semibold">{mine ? t("srfq.yourQuoteT") : t("srfq.sendQuoteT")}</h2>
        <p className="mt-1 text-sm text-ink-500">{t("srfq.quoteLede")}</p>
        <div className="mt-5">
          {rfq.status !== "OPEN" ? (
            <Notice>{mine ? t("srfq.closedMine") : t("srfq.closed")}</Notice>
          ) : supplier.status !== "APPROVED" ? (
            <Notice tone="warn">{t("srfq.mustApprove")}</Notice>
          ) : (
            <QuoteForm
              rfqId={rfq.id}
              d={{ message: mine?.message ?? "", unitPrice: mine?.unitPrice?.toString() ?? "", leadTimeDays: mine?.leadTimeDays?.toString() ?? "", validUntil: mine?.validUntil?.toISOString().slice(0, 10) ?? "" }}
              updating={!!mine}
            />
          )}
        </div>
      </section>
    </>
  );
}
