import type { Rfq, RfqAttachment, Category } from "@prisma/client";
import { Icon } from "./icons";
import { getI18n } from "@/i18n/server";

export async function RfqDetails({ rfq, showContact }: { rfq: Rfq & { attachments: RfqAttachment[]; category: Category }; showContact: boolean }) {
  const i = await getI18n();
  const { t, f } = i;
  return (
    <div className="card divide-y divide-ink-100">
      <dl className="grid grid-cols-2 gap-4 p-5 text-sm sm:grid-cols-4">
        <div><dt className="eyebrow">{t("rfqd.quantity")}</dt><dd className="mt-1 font-mono font-semibold">{f.num(rfq.quantity)} {f.unit(rfq.unit)}</dd></div>
        <div><dt className="eyebrow">{t("rfqd.category")}</dt><dd className="mt-1 font-medium">{i.L(rfq.category, "name")}</dd></div>
        <div><dt className="eyebrow">{t("rfqd.neededBy")}</dt><dd className="mt-1 font-medium">{f.date(rfq.deadline)}</dd></div>
        <div><dt className="eyebrow">{t("rfqd.deliverTo")}</dt><dd className="mt-1 font-medium">{rfq.deliveryGovernorate ? i.gov(rfq.deliveryGovernorate) : "—"}</dd></div>
      </dl>
      {rfq.specs && (
        <div className="p-5"><p className="eyebrow mb-2">{t("rfqd.specs")}</p><p dir="auto" className="whitespace-pre-line text-sm leading-relaxed">{rfq.specs}</p></div>
      )}
      {rfq.notes && (
        <div className="p-5"><p className="eyebrow mb-2">{t("rfqd.notes")}</p><p dir="auto" className="whitespace-pre-line text-sm leading-relaxed">{rfq.notes}</p></div>
      )}
      {rfq.attachments.length > 0 && (
        <div className="p-5">
          <p className="eyebrow mb-2">{t("rfqd.attachments")}</p>
          <ul className="space-y-1.5 text-sm">
            {rfq.attachments.map((a) => (
              <li key={a.id}>
                <a href={`/api/rfq-attachments/${a.id}`} className="link inline-flex items-center gap-2"><Icon name="download" size={15} />{a.filename}</a>
                <span className="ms-2 text-xs text-ink-500">{t("rfqd.kb", { n: Math.round(a.size / 1024) })}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {showContact && (
        <div className="p-5">
          <p className="eyebrow mb-2">{t("rfqd.buyerContact")}</p>
          <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
            <li>{rfq.contactName}{rfq.contactCompany ? ` — ${rfq.contactCompany}` : ""}</li>
            <li><a className="link" href={`mailto:${rfq.contactEmail}`}>{rfq.contactEmail}</a></li>
            <li><a className="link" dir="ltr" href={`tel:${rfq.contactPhone.replace(/\s/g, "")}`}>{rfq.contactPhone}</a></li>
          </ul>
        </div>
      )}
    </div>
  );
}
