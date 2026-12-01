import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge, SupplierLogo } from "@/components/ui";
import { timeAgo } from "@/lib/format";

export const metadata = { title: "Messages" };

export default async function BuyerInquiries() {
  const user = await requireRole("BUYER", "/account/inquiries");
  const inquiries = await db.inquiry.findMany({
    where: { buyerId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { supplier: { select: { name: true, logoUrl: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader eyebrow="Messages" title="Conversations with suppliers" description="Track every inquiry you've sent and the suppliers' replies." />
      {inquiries.length === 0 ? (
        <EmptyState title="No conversations yet" body="Use “Message supplier” on any profile or product page." action={<Link href="/suppliers" className="btn-dark btn-sm">Find suppliers</Link>} />
      ) : (
        <ul className="card divide-y divide-ink-100">
          {inquiries.map((i) => (
            <li key={i.id}>
              <Link href={`/account/inquiries/${i.id}`} className="flex items-center gap-4 p-4 hover:bg-ink-50">
                <SupplierLogo name={i.supplier.name} url={i.supplier.logoUrl} size={40} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${i.buyerUnread ? "font-semibold" : "font-medium"}`}>{i.subject}</p>
                  <p className="truncate text-xs text-ink-500">{i.supplier.name} — {i.messages[0]?.body}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-ink-500">{timeAgo(i.updatedAt)}</span>
                  {i.buyerUnread ? <span className="tag bg-signal text-white">New reply</span> : <StatusBadge status={i.status} />}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
