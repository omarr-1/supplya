import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Notice, PageHeader, StatusBadge, SupplierLogo, VerifiedBadge } from "@/components/ui";
import { RfqDetails } from "@/components/rfq-details";
import { closeRfqAction } from "@/app/actions/rfq";
import { SubmitButton } from "@/components/form";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("th.rfq") };
}

export default async function BuyerRfqDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const user = await requireRole("BUYER", `/account/rfqs/${id}`);
  const { t, f, L } = await getI18n();
  const rfq = await db.rfq.findFirst({
    where: { id, buyerId: user.id },
    include: {
      category: true, attachments: true, targetSupplier: { select: { name: true, nameAr: true, slug: true } },
      _count: { select: { recipients: true } },
      responses: { orderBy: { createdAt: "desc" }, include: { supplier: { select: { name: true, nameAr: true, slug: true, logoUrl: true, brandColor: true, verified: true, governorate: true, phone: true, email: true } } } },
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
        description={<>{t("acc.posted", { date: f.date(rfq.createdAt), n: rfq._count.recipients })}{rfq.targetSupplier && <> <Link className="link" href={`/suppliers/${rfq.targetSupplier.slug}`}>{t("acc.including", { name: L(rfq.targetSupplier, "name") })}</Link></>}</>}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={rfq.status} />
            {rfq.status !== "REMOVED" && (
              <form action={closeRfqAction}>
                <input type="hidden" name="rfqId" value={rfq.id} />
                <SubmitButton className="btn-outline btn-sm" pendingText={t("c.updating")}>{rfq.status === "OPEN" ? t("acc.closeRfq") : t("acc.reopenRfq")}</SubmitButton>
              </form>
            )}
          </div>
        }
      />
      {created && (
        <div className="mb-6">
          <Notice tone="ok">
            {t("acc.rfqCreated", { n: rfq._count.recipients })} {rfq._count.recipients === 0 && t("acc.rfqNoRecipients")}
          </Notice>
        </div>
      )}
      {rfq.status === "REMOVED" && <div className="mb-6"><Notice tone="error">{t("acc.rfqRemoved")}</Notice></div>}
      <RfqDetails rfq={rfq} showContact />
      <section className="mt-10">
        <h2 className="mb-4 font-semibold">{t("acc.quotesN", { n: rfq.responses.length })}</h2>
        {rfq.responses.length === 0 ? (
          <p className="card hatch p-8 text-center text-sm text-ink-500">{t("acc.noQuotes")}</p>
        ) : (
          <ul className="space-y-4">
            {rfq.responses.map((r) => (
              <li key={r.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <SupplierLogo name={r.supplier.name} url={r.supplier.logoUrl} size={44} color={r.supplier.brandColor} />
                    <div>
                      <Link href={`/suppliers/${r.supplier.slug}`} className="font-semibold hover:underline">{L(r.supplier, "name")}</Link>
                      <p className="text-xs text-ink-500">{f.date(r.createdAt)}</p>
                    </div>
                    {r.supplier.verified && <VerifiedBadge compact />}
                  </div>
                  <dl className="flex flex-wrap gap-6 text-sm">
                    <div><dt className="eyebrow">{t("acc.unitPrice")}</dt><dd className="mt-1 font-mono font-semibold">{r.unitPrice != null ? f.money(r.unitPrice) : "—"}</dd></div>
                    <div><dt className="eyebrow">{t("acc.leadTime")}</dt><dd className="mt-1 font-mono font-semibold">{r.leadTimeDays != null ? t("lp.days", { n: r.leadTimeDays }) : "—"}</dd></div>
                    <div><dt className="eyebrow">{t("acc.validUntil")}</dt><dd className="mt-1 font-mono font-semibold">{f.date(r.validUntil)}</dd></div>
                  </dl>
                </div>
                <p dir="auto" className="mt-4 whitespace-pre-line text-sm leading-relaxed">{r.message}</p>
                <div className="mt-4 flex flex-wrap gap-3 border-t border-ink-100 pt-4 text-sm">
                  {r.supplier.email && <a className="btn-outline btn-sm" href={`mailto:${r.supplier.email}?subject=${encodeURIComponent(`${rfq.reference}: ${rfq.title}`)}`}>{t("acc.emailSupplier")}</a>}
                  {r.supplier.phone && <a className="btn-outline btn-sm" href={`tel:${r.supplier.phone.replace(/\s/g, "")}`}>{t("acc.call", { n: r.supplier.phone })}</a>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
