import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { PageHeader, Stat, StatusBadge, EmptyState } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";
import { Icon } from "@/components/icons";

export const metadata = { title: "My account" };

export default async function AccountHome() {
  const user = await requireRole("BUYER", "/account");
  const [rfqs, openRfqs, quotes, saved, inquiries] = await Promise.all([
    db.rfq.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { _count: { select: { responses: true } } } }),
    db.rfq.count({ where: { buyerId: user.id, status: "OPEN" } }),
    db.rfqResponse.count({ where: { rfq: { buyerId: user.id } } }),
    db.favorite.count({ where: { userId: user.id } }),
    db.inquiry.count({ where: { buyerId: user.id } }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Overview" title={`Welcome, ${user.name.split(" ")[0]}`} actions={<Link href="/rfq/new" className="btn-primary"><Icon name="plus" size={16} /> New RFQ</Link>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Open RFQs" value={formatNumber(openRfqs)} />
        <Stat label="Quotes received" value={formatNumber(quotes)} />
        <Stat label="Conversations" value={formatNumber(inquiries)} />
        <Stat label="Saved suppliers" value={formatNumber(saved)} />
      </div>
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Recent RFQs</h2>
          <Link href="/account/rfqs" className="btn-ghost btn-sm">View all</Link>
        </div>
        {rfqs.length === 0 ? (
          <EmptyState title="No RFQs yet" body="Post a request and relevant suppliers will send you quotes." action={<Link href="/rfq/new" className="btn-primary btn-sm">Post an RFQ</Link>} />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Reference</th><th>Request</th><th>Quotes</th><th>Status</th><th>Posted</th></tr></thead>
              <tbody>
                {rfqs.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs">{r.reference}</td>
                    <td><Link href={`/account/rfqs/${r.id}`} className="font-medium hover:underline">{r.title}</Link></td>
                    <td className="font-mono">{r._count.responses}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-ink-500">{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
