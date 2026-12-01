import type { Rfq, RfqAttachment, Category } from "@prisma/client";
import { formatDate, formatNumber } from "@/lib/format";
import { Icon } from "./icons";

export function RfqDetails({ rfq, showContact }: { rfq: Rfq & { attachments: RfqAttachment[]; category: Category }; showContact: boolean }) {
  return (
    <div className="card divide-y divide-ink-100">
      <dl className="grid grid-cols-2 gap-4 p-5 text-sm sm:grid-cols-4">
        <div><dt className="eyebrow">Quantity</dt><dd className="mt-1 font-mono font-semibold">{formatNumber(rfq.quantity)} {rfq.unit}</dd></div>
        <div><dt className="eyebrow">Category</dt><dd className="mt-1 font-medium">{rfq.category.name}</dd></div>
        <div><dt className="eyebrow">Needed by</dt><dd className="mt-1 font-medium">{formatDate(rfq.deadline)}</dd></div>
        <div><dt className="eyebrow">Deliver to</dt><dd className="mt-1 font-medium">{rfq.deliveryGovernorate ?? "—"}</dd></div>
      </dl>
      {rfq.specs && (
        <div className="p-5"><p className="eyebrow mb-2">Technical specifications</p><p className="whitespace-pre-line text-sm leading-relaxed">{rfq.specs}</p></div>
      )}
      {rfq.notes && (
        <div className="p-5"><p className="eyebrow mb-2">Notes</p><p className="whitespace-pre-line text-sm leading-relaxed">{rfq.notes}</p></div>
      )}
      {rfq.attachments.length > 0 && (
        <div className="p-5">
          <p className="eyebrow mb-2">Attachments</p>
          <ul className="space-y-1.5 text-sm">
            {rfq.attachments.map((a) => (
              <li key={a.id}>
                <a href={`/api/rfq-attachments/${a.id}`} className="link inline-flex items-center gap-2"><Icon name="download" size={15} />{a.filename}</a>
                <span className="ml-2 text-xs text-ink-500">{(a.size / 1024).toFixed(0)} KB</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {showContact && (
        <div className="p-5">
          <p className="eyebrow mb-2">Buyer contact</p>
          <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
            <li>{rfq.contactName}{rfq.contactCompany ? ` — ${rfq.contactCompany}` : ""}</li>
            <li><a className="link" href={`mailto:${rfq.contactEmail}`}>{rfq.contactEmail}</a></li>
            <li><a className="link" href={`tel:${rfq.contactPhone.replace(/\s/g, "")}`}>{rfq.contactPhone}</a></li>
          </ul>
        </div>
      )}
    </div>
  );
}
