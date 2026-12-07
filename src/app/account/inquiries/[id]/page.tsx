import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Notice, PageHeader, StatusBadge } from "@/components/ui";
import { Thread } from "@/components/thread";
import { ReplyForm } from "@/components/inquiry-form";
import { closeInquiryAction } from "@/app/actions/buyer";
import { SubmitButton } from "@/components/form";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("conv.eyebrow") };
}

export default async function BuyerInquiry({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { id } = await params;
  const { sent } = await searchParams;
  const user = await requireRole("BUYER", `/account/inquiries/${id}`);
  const { t, L } = await getI18n();
  const inquiry = await db.inquiry.findFirst({
    where: { id, buyerId: user.id },
    include: { supplier: { select: { name: true, nameAr: true, slug: true } }, listing: { select: { title: true, titleAr: true, slug: true } }, messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } } },
  });
  if (!inquiry) notFound();
  if (inquiry.buyerUnread) await db.inquiry.update({ where: { id }, data: { buyerUnread: false } });
  return (
    <>
      <PageHeader
        eyebrow={t("conv.eyebrow")}
        title={inquiry.subject}
        description={<>{t("conv.with")} <Link href={`/suppliers/${inquiry.supplier.slug}`} className="link">{L(inquiry.supplier, "name")}</Link>{inquiry.listing && <> {t("conv.about")} <Link href={`/products/${inquiry.listing.slug}`} className="link">{L(inquiry.listing, "title")}</Link></>}</>}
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
      {sent && <div className="mb-6"><Notice tone="ok">{t("conv.sent")}</Notice></div>}
      <Thread messages={inquiry.messages} meId={user.id} />
      <div className="card mt-6 p-5">
        {inquiry.status === "OPEN" ? <ReplyForm inquiryId={inquiry.id} as="buyer" /> : <p className="text-sm text-ink-500">{t("conv.closed")}</p>}
      </div>
    </>
  );
}
