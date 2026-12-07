import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.inquiries") };
}

export default async function SupplierInquiries() {
  const { supplier } = await requireSupplier();
  const { t, f, L } = await getI18n();
  const inquiries = await db.inquiry.findMany({
    where: { supplierId: supplier.id },
    orderBy: { updatedAt: "desc" },
    include: { buyer: { select: { name: true, company: true } }, listing: { select: { title: true, titleAr: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader eyebrow={t("sd.inquiries")} title={t("sinq.title")} description={t("sinq.lede")} />
      {inquiries.length === 0 ? (
        <EmptyState title={t("sinq.emptyT")} body={t("sinq.emptyB")} />
      ) : (
        <ul className="card divide-y divide-ink-100">
          {inquiries.map((q) => (
            <li key={q.id}>
              <Link href={`/supplier/inquiries/${q.id}`} className="flex items-center gap-4 p-4 hover:bg-ink-50">
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${q.supplierUnread ? "font-semibold" : "font-medium"}`} dir="auto">{q.subject}</p>
                  <p className="truncate text-xs text-ink-500">{q.buyer.name}{q.buyer.company ? ` (${q.buyer.company})` : ""}{q.listing ? ` · ${L(q.listing, "title")}` : ""} — {q.messages[0]?.body}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-ink-500">{f.ago(q.updatedAt)}</span>
                  {q.supplierUnread ? <span className="tag bg-accent text-white">{t("c.new")}</span> : <StatusBadge status={q.status} />}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
