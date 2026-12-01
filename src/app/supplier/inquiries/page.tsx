import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { timeAgo } from "@/lib/format";

export const metadata = { title: "Inquiries" };

export default async function SupplierInquiries() {
  const { supplier } = await requireSupplier();
  const inquiries = await db.inquiry.findMany({
    where: { supplierId: supplier.id },
    orderBy: { updatedAt: "desc" },
    include: { buyer: { select: { name: true, company: true } }, listing: { select: { title: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader eyebrow="Inquiries" title="Buyer inquiries" description="Messages from buyers about your company and listings." />
      {inquiries.length === 0 ? (
        <EmptyState title="No inquiries yet" body="Complete your profile and add listings to start receiving messages." />
      ) : (
        <ul className="card divide-y divide-ink-100">
          {inquiries.map((i) => (
            <li key={i.id}>
              <Link href={`/supplier/inquiries/${i.id}`} className="flex items-center gap-4 p-4 hover:bg-ink-50">
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${i.supplierUnread ? "font-semibold" : "font-medium"}`}>{i.subject}</p>
                  <p className="truncate text-xs text-ink-500">{i.buyer.name}{i.buyer.company ? ` (${i.buyer.company})` : ""}{i.listing ? ` · ${i.listing.title}` : ""} — {i.messages[0]?.body}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-ink-500">{timeAgo(i.updatedAt)}</span>
                  {i.supplierUnread ? <span className="tag bg-signal text-white">New</span> : <StatusBadge status={i.status} />}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
