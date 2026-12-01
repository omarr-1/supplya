import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Notice, PageHeader, StatusBadge, SupplierLogo, VerifiedBadge } from "@/components/ui";
import { RfqDetails } from "@/components/rfq-details";
import { formatDate, formatNumber } from "@/lib/format";
import { closeRfqAction } from "@/app/actions/rfq";
import { SubmitButton } from "@/components/form";

export const metadata = { title: "RFQ" };

export default async function BuyerRfqDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const user = await requireRole("BUYER", `/account/rfqs/${id}`);
  const rfq = await db.rfq.findFirst({
    where: { id, buyerId: user.id },
    include: {
      category: true, attachments: true, targetSupplier: { select: { name: true, slug: true } },
      _count: { select: { recipients: true } },
      responses: { orderBy: { createdAt: "desc" }, include: { supplier: { select: { name: true, slug: true, logoUrl: true, verified: true, governorate: true, phone: true, email: true } } } },
    },
  });
  if (!rfq) notFound();
  // Viewing marks quotes as read.
  await db.rfqResponse.updateMany({ where: { rfqId: rfq.id, readByBuyer: false }, data: { readByBuyer: true } });

  return (
    <>
      <PageHeader
        eyebrow={rfq.reference}
        title={rfq.title}
        description={<>Posted {formatDate(rfq.createdAt)} · sent to {rfq._count.recipients} supplier{rfq._count.recipients === 1 ? "" : "s"}{rfq.targetSupplier ? <> including <Link className="link" href={`/suppliers/${rfq.targetSupplier.slug}`}>{rfq.targetSupplier.name}</Link></> : null}</>}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={rfq.status} />
            {rfq.status !== "REMOVED" && (
              <form action={closeRfqAction}>
                <input type="hidden" name="rfqId" value={rfq.id} />
                <SubmitButton className="btn-outline btn-sm" pendingText="Updating…">{rfq.status === "OPEN" ? "Close RFQ" : "Reopen RFQ"}</SubmitButton>
              </form>
            )}
          </div>
        }
      />
      {created && (
        <div className="mb-6">
          <Notice tone="ok">
            Your RFQ was posted and sent to {rfq._count.recipients} supplier{rfq._count.recipients === 1 ? "" : "s"}. Quotes will appear below.
            {rfq._count.recipients === 0 && " No supplier currently receives leads for this category; try choosing a specific supplier from the directory."}
          </Notice>
        </div>
      )}
      {rfq.status === "REMOVED" && <div className="mb-6"><Notice tone="error">This RFQ was removed by Supplya moderators.</Notice></div>}
      <RfqDetails rfq={rfq} showContact />
      <section className="mt-10">
        <h2 className="mb-4 font-semibold">Quotes ({rfq.responses.length})</h2>
        {rfq.responses.length === 0 ? (
          <p className="card hatch p-8 text-center text-sm text-ink-500">No quotes yet. Suppliers usually respond within 1–3 business days.</p>
        ) : (
          <ul className="space-y-4">
            {rfq.responses.map((r) => (
              <li key={r.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <SupplierLogo name={r.supplier.name} url={r.supplier.logoUrl} size={44} />
                    <div>
                      <Link href={`/suppliers/${r.supplier.slug}`} className="font-semibold hover:underline">{r.supplier.name}</Link>
                      <p className="text-xs text-ink-500">{r.supplier.governorate} · {formatDate(r.createdAt)}</p>
                    </div>
                    {r.supplier.verified && <VerifiedBadge compact />}
                  </div>
                  <dl className="flex gap-6 text-sm">
                    <div><dt className="eyebrow">Unit price</dt><dd className="mt-1 font-mono font-semibold">{r.unitPrice != null ? `${r.currency} ${formatNumber(r.unitPrice)}` : "—"}</dd></div>
                    <div><dt className="eyebrow">Lead time</dt><dd className="mt-1 font-mono font-semibold">{r.leadTimeDays != null ? `${r.leadTimeDays} days` : "—"}</dd></div>
                    <div><dt className="eyebrow">Valid until</dt><dd className="mt-1 font-mono font-semibold">{formatDate(r.validUntil)}</dd></div>
                  </dl>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{r.message}</p>
                <div className="mt-4 flex flex-wrap gap-3 border-t border-ink-100 pt-4 text-sm">
                  {r.supplier.email && <a className="btn-outline btn-sm" href={`mailto:${r.supplier.email}?subject=${encodeURIComponent(`${rfq.reference}: ${rfq.title}`)}`}>Email supplier</a>}
                  {r.supplier.phone && <a className="btn-outline btn-sm" href={`tel:${r.supplier.phone.replace(/\s/g, "")}`}>Call {r.supplier.phone}</a>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
