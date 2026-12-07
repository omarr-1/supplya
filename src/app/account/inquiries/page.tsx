import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge, SupplierLogo } from "@/components/ui";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("acc.messages") };
}

export default async function BuyerInquiries() {
  const user = await requireRole("BUYER", "/account/inquiries");
  const { t, f, L } = await getI18n();
  const inquiries = await db.inquiry.findMany({
    where: { buyerId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { supplier: { select: { name: true, nameAr: true, logoUrl: true, brandColor: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader eyebrow={t("acc.messages")} title={t("acc.msgTitle")} description={t("acc.msgLede")} />
      {inquiries.length === 0 ? (
        <EmptyState title={t("acc.noConvT")} body={t("acc.noConvB")} action={<Link href="/suppliers" className="btn-dark btn-sm">{t("acc.findSuppliers")}</Link>} />
      ) : (
        <ul className="card divide-y divide-ink-100">
          {inquiries.map((q) => (
            <li key={q.id}>
              <Link href={`/account/inquiries/${q.id}`} className="flex items-center gap-4 p-4 hover:bg-ink-50">
                <SupplierLogo name={q.supplier.name} url={q.supplier.logoUrl} size={40} color={q.supplier.brandColor} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${q.buyerUnread ? "font-semibold" : "font-medium"}`} dir="auto">{q.subject}</p>
                  <p className="truncate text-xs text-ink-500">{L(q.supplier, "name")} — {q.messages[0]?.body}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-ink-500">{f.ago(q.updatedAt)}</span>
                  {q.buyerUnread ? <span className="tag bg-accent text-white">{t("acc.newReply")}</span> : <StatusBadge status={q.status} />}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
