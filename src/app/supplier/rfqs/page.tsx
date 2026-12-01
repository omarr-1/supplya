import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { formatDate, formatNumber } from "@/lib/format";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";

export const metadata = { title: "RFQs" };

export default async function SupplierRfqs() {
  const { supplier } = await requireSupplier();
  const ent = entitlementsFromSub(supplier.subscription);
  const items = await db.rfqRecipient.findMany({
    where: { supplierId: supplier.id, rfq: { status: { not: "REMOVED" } } },
    orderBy: { createdAt: "desc" },
    include: { rfq: { include: { category: true, responses: { where: { supplierId: supplier.id }, select: { id: true } } } } },
  });
  return (
    <>
      <PageHeader
        eyebrow="RFQs"
        title="Requests for quotation"
        description={ent.categoryLeads ? "RFQs sent directly to you, plus RFQs posted in your industry." : "RFQs sent directly to you. Upgrade to Growth to also receive every RFQ posted in your industry."}
        actions={!ent.categoryLeads ? <Link href="/supplier/subscription" className="btn-dark">Get industry leads</Link> : undefined}
      />
      {items.length === 0 ? (
        <EmptyState title="No RFQs yet" body="When buyers send you an RFQ it will appear here." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Request</th><th>Quantity</th><th>Needed by</th><th>Source</th><th>Your quote</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>
              {items.map(({ rfq, viewedAt, direct, createdAt, id }) => (
                <tr key={id}>
                  <td>
                    <Link href={`/supplier/rfqs/${rfq.id}`} className={`hover:underline ${viewedAt ? "font-medium" : "font-semibold"}`}>{rfq.title}</Link>
                    {!viewedAt && <span className="ml-2 tag bg-signal text-white">New</span>}
                    <p className="font-mono text-[11px] text-ink-500">{rfq.reference} · {rfq.category.name}</p>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{formatNumber(rfq.quantity)} {rfq.unit}</td>
                  <td className="whitespace-nowrap">{formatDate(rfq.deadline)}</td>
                  <td>{direct ? <span className="tag bg-ink-900 text-white">Direct</span> : <span className="tag bg-ink-100 text-ink-600">Industry lead</span>}</td>
                  <td>{rfq.responses.length ? <span className="tag bg-ok-100 text-ok">Sent</span> : <span className="text-ink-400">—</span>}</td>
                  <td><StatusBadge status={rfq.status} /></td>
                  <td className="whitespace-nowrap text-ink-500">{formatDate(createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
