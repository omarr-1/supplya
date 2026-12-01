import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Notice, PageHeader, StatusBadge } from "@/components/ui";
import { RfqDetails } from "@/components/rfq-details";
import { QuoteForm } from "./quote-form";

export const metadata = { title: "RFQ" };

export default async function SupplierRfqDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supplier } = await requireSupplier();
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
      <PageHeader eyebrow={rfq.reference} title={rfq.title} description={<>Received {formatDate(recipient.createdAt)} · {recipient.direct ? "sent directly to you" : "industry lead"}</>} actions={<StatusBadge status={rfq.status} />} />
      <RfqDetails rfq={rfq} showContact />
      <section className="card mt-8 p-6">
        <h2 className="font-semibold">{mine ? "Your quote" : "Send a quote"}</h2>
        <p className="mt-1 text-sm text-ink-500">The buyer sees your quote in their dashboard and contacts you directly to negotiate.</p>
        <div className="mt-5">
          {rfq.status !== "OPEN" ? (
            <Notice>This RFQ is closed{mine ? "; your quote remains visible to the buyer." : "."}</Notice>
          ) : supplier.status !== "APPROVED" ? (
            <Notice tone="warn">Your profile must be approved before you can send quotes.</Notice>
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
