import { db } from "@/lib/db";
import { first } from "@/lib/queries";
import { formatDate, formatNumber } from "@/lib/format";
import { PageHeader, Pagination, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { adminRemoveRfqAction } from "@/app/actions/rfq";

export const metadata = { title: "RFQs — Admin" };
const PER = 25;

export default async function AdminRfqs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const [total, rows] = await Promise.all([
    db.rfq.count(),
    db.rfq.findMany({
      orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER,
      include: { buyer: { select: { name: true, email: true } }, category: true, targetSupplier: { select: { name: true } }, _count: { select: { recipients: true, responses: true, attachments: true } } },
    }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Admin" title="RFQ monitoring" description="All requests for quotation, their reach and response. Remove spam or policy violations." />
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead><tr><th>RFQ</th><th>Buyer</th><th>Qty</th><th>Recipients</th><th>Quotes</th><th>Status</th><th>Posted</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <p className="font-medium">{r.title}</p>
                  <p className="font-mono text-[11px] text-ink-500">{r.reference} · {r.category.name}{r.targetSupplier ? ` · direct to ${r.targetSupplier.name}` : ""}{r._count.attachments ? ` · ${r._count.attachments} files` : ""}</p>
                </td>
                <td><p>{r.buyer.name}</p><p className="text-xs text-ink-500">{r.buyer.email}</p></td>
                <td className="whitespace-nowrap font-mono text-xs">{formatNumber(r.quantity)} {r.unit}</td>
                <td className="font-mono">{r._count.recipients}</td>
                <td className="font-mono">{r._count.responses}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className="whitespace-nowrap text-ink-500">{formatDate(r.createdAt)}</td>
                <td>
                  <form action={adminRemoveRfqAction}>
                    <input type="hidden" name="rfqId" value={r.id} />
                    <ConfirmButton message={r.status === "REMOVED" ? "Restore this RFQ?" : "Remove this RFQ? Suppliers will no longer see it."} className={r.status === "REMOVED" ? "btn-outline btn-sm" : "btn-danger btn-sm"}>
                      {r.status === "REMOVED" ? "Restore" : "Remove"}
                    </ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-ink-500">No RFQs yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / PER))} makeHref={(p) => `/admin/rfqs?page=${p}`} />
    </>
  );
}
