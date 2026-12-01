import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/ui";
import { Thread } from "@/components/thread";
import { ReplyForm } from "@/components/inquiry-form";
import { closeInquiryAction } from "@/app/actions/buyer";
import { SubmitButton } from "@/components/form";

export const metadata = { title: "Inquiry" };

export default async function SupplierInquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, supplier } = await requireSupplier();
  const inquiry = await db.inquiry.findFirst({
    where: { id, supplierId: supplier.id },
    include: { buyer: { select: { name: true, email: true, phone: true, company: true } }, listing: { select: { title: true, slug: true } }, messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } } },
  });
  if (!inquiry) notFound();
  if (inquiry.supplierUnread) await db.inquiry.update({ where: { id }, data: { supplierUnread: false } });
  return (
    <>
      <PageHeader
        eyebrow="Inquiry"
        title={inquiry.subject}
        description={<>From {inquiry.buyer.name}{inquiry.buyer.company ? `, ${inquiry.buyer.company}` : ""}{inquiry.listing && <> · about <Link href={`/products/${inquiry.listing.slug}`} className="link">{inquiry.listing.title}</Link></>}</>}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={inquiry.status} />
            <form action={closeInquiryAction}>
              <input type="hidden" name="inquiryId" value={inquiry.id} />
              <SubmitButton className="btn-outline btn-sm">{inquiry.status === "OPEN" ? "Close" : "Reopen"}</SubmitButton>
            </form>
          </div>
        }
      />
      <div className="card mb-6 flex flex-wrap gap-x-6 gap-y-1 p-4 text-sm">
        <span className="text-ink-500">Buyer contact:</span>
        <a href={`mailto:${inquiry.buyer.email}`} className="link">{inquiry.buyer.email}</a>
        {inquiry.buyer.phone && <a href={`tel:${inquiry.buyer.phone.replace(/\s/g, "")}`} className="link">{inquiry.buyer.phone}</a>}
      </div>
      <Thread messages={inquiry.messages} meId={user.id} />
      <div className="card mt-6 p-5">
        {inquiry.status === "OPEN" ? <ReplyForm inquiryId={inquiry.id} as="supplier" /> : <p className="text-sm text-ink-500">This conversation is closed. Reopen it to reply.</p>}
      </div>
    </>
  );
}
