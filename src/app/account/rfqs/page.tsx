import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";

export const metadata = { title: "My RFQs" };

export default async function BuyerRfqs() {
  const user = await requireRole("BUYER", "/account/rfqs");
  const rfqs = await db.rfq.findMany({
    where: { buyerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { category: true, _count: { select: { responses: true, recipients: true } }, responses: { where: { readByBuyer: false }, select: { id: true } } },
  });
  return (
    <>
      <PageHeader eyebrow="RFQs" title="My requests for quotation" actions={<Link href="/rfq/new" className="btn-primary"><Icon name="plus" size={16} /> New RFQ</Link>} />
      {rfqs.length === 0 ? (
        <EmptyState title="No RFQs yet" body="Post a request and relevant suppliers will send you quotes." action={<Link href="/rfq/new" className="btn-primary btn-sm">Post an RFQ</Link>} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Reference</th><th>Request</th><th>Quantity</th><th>Sent to</th><th>Quotes</th><th>Status</th><th>Posted</th></tr></thead>
            <tbody>
              {rfqs.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-xs">{r.reference}</td>
                  <td>
                    <Link href={`/account/rfqs/${r.id}`} className="font-medium hover:underline">{r.title}</Link>
                    <p className="text-xs text-ink-500">{r.category.name}</p>
                  </td>
                  <td className="font-mono text-xs">{formatNumber(r.quantity)} {r.unit}</td>
                  <td className="font-mono">{r._count.recipients}</td>
                  <td className="font-mono">
                    {r._count.responses}
                    {r.responses.length > 0 && <span className="ml-2 tag bg-signal text-white">{r.responses.length} new</span>}
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="text-ink-500">{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
