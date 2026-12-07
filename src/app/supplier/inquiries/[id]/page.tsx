import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/ui";
import { Thread } from "@/components/thread";
import { ReplyForm } from "@/components/inquiry-form";
import { closeInquiryAction } from "@/app/actions/buyer";
import { SubmitButton } from "@/components/form";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.inquiries") };
}

export default async function SupplierInquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, supplier } = await requireSupplier();
  const { t, L } = await getI18n();
  const inquiry = await db.inquiry.findFirst({
    where: { id, supplierId: supplier.id },
    include: { buyer: { select: { name: true, email: true, phone: true, company: true } }, listing: { select: { title: true, titleAr: true, slug: true } }, messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } } },
  });
  if (!inquiry) notFound();
  if (inquiry.supplierUnread) await db.inquiry.update({ where: { id }, data: { supplierUnread: false } });
  return (
    <>
      <PageHeader
        eyebrow={t("sd.inquiries")}
        title={inquiry.subject}
        description={<>{t("conv.from")} {inquiry.buyer.name}{inquiry.buyer.company ? `, ${inquiry.buyer.company}` : ""}{inquiry.listing && <> · {t("conv.about")} <Link href={`/products/${inquiry.listing.slug}`} className="link">{L(inquiry.listing, "title")}</Link></>}</>}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={inquiry.status} />
            <form action={closeInquiryAction}>
              <input type="hidden" name="inquiryId" value={inquiry.id} />
              <SubmitButton className="btn-outline btn-sm">{inquiry.status === "OPEN" ? t("c.close") : t("c.reopen")}</SubmitButton>
            </form>
          </div>
        }
      />
      <div className="card mb-6 flex flex-wrap gap-x-6 gap-y-1 p-4 text-sm">
        <span className="text-ink-500">{t("conv.buyerContact")}</span>
        <a href={`mailto:${inquiry.buyer.email}`} className="link">{inquiry.buyer.email}</a>
        {inquiry.buyer.phone && <a href={`tel:${inquiry.buyer.phone.replace(/\s/g, "")}`} className="link" dir="ltr">{inquiry.buyer.phone}</a>}
      </div>
      <Thread messages={inquiry.messages} meId={user.id} />
      <div className="card mt-6 p-5">
        {inquiry.status === "OPEN" ? <ReplyForm inquiryId={inquiry.id} as="supplier" /> : <p className="text-sm text-ink-500">{t("conv.closed")}</p>}
      </div>
    </>
  );
}
