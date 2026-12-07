"use client";

import { useActionState } from "react";
import { createRfqAction } from "@/app/actions/rfq";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { GOVERNORATES, UNITS } from "@/lib/constants";
import { useI18n } from "@/i18n/client";

type Defaults = { title: string; categoryId: string; unit: string; contactName: string; contactEmail: string; contactPhone: string; contactCompany: string };

export function RfqForm({ categories, defaults, targetSupplierId, listingId }: { categories: { value: string; label: string }[]; defaults: Defaults; targetSupplierId?: string; listingId?: string }) {
  const [state, action] = useActionState(createRfqAction, undefined);
  const i = useI18n();
  const { t } = i;
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {targetSupplierId && <input type="hidden" name="targetSupplierId" value={targetSupplierId} />}
      {listingId && <input type="hidden" name="listingId" value={listingId} />}

      <section className="card grid gap-4 p-6 sm:grid-cols-6">
        <p className="eyebrow sm:col-span-6">{t("rfq.what")}</p>
        <Field label={t("rfq.product")} name="title" state={state} defaultValue={defaults.title} required className="sm:col-span-6" placeholder={t("rfq.productPh")} />
        <Field label={t("rfq.category")} name="categoryId" as="select" options={categories} state={state} defaultValue={defaults.categoryId} required className="sm:col-span-6" />
        <Field label={t("rfq.quantity")} name="quantity" type="number" min={1} state={state} required className="sm:col-span-3" />
        <Field label={t("rfq.unit")} name="unit" as="select" options={UNITS.map((u) => ({ value: u, label: i.f.unit(u) }))} state={state} defaultValue={defaults.unit} required className="sm:col-span-3" />
        <Field label={t("rfq.specs")} name="specs" as="textarea" rows={5} state={state} className="sm:col-span-6" placeholder={t("rfq.specsPh")} dir="auto" />
        <div className="sm:col-span-6">
          <label htmlFor="f-attachments" className="label">{t("rfq.attachments")}</label>
          <input id="f-attachments" name="attachments" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx,.zip" className="block w-full text-sm file:me-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm hover:file:border-ink-400" aria-invalid={state?.errors?.attachments ? true : undefined} />
          {state?.errors?.attachments ? <FieldError state={state} name="attachments" /> : <p className="hint">{t("rfq.attachHint")}</p>}
        </div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("rfq.delivery")}</p>
        <Field label={t("rfq.neededBy")} name="deadline" type="date" min={tomorrow} state={state} />
        <Field label={t("rfq.deliverGov")} name="deliveryGovernorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) }))} state={state} />
        <Field label={t("rfq.notes")} name="notes" as="textarea" rows={3} state={state} className="sm:col-span-2" placeholder={t("rfq.notesPh")} dir="auto" />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("rfq.contact")}</p>
        <Field label={t("rfq.contactName")} name="contactName" state={state} defaultValue={defaults.contactName} required />
        <Field label={t("rfq.company")} name="contactCompany" state={state} defaultValue={defaults.contactCompany} />
        <Field label={t("rfq.email")} name="contactEmail" type="email" state={state} defaultValue={defaults.contactEmail} required dir="ltr" />
        <Field label={t("rfq.phone")} name="contactPhone" type="tel" state={state} defaultValue={defaults.contactPhone} required dir="ltr" />
        <p className="text-xs text-ink-500 sm:col-span-2">{t("rfq.contactNote")}</p>
      </section>

      {targetSupplierId && (
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="broadcast" defaultChecked={state?.values?.broadcast === "on"} className="check mt-0.5" />
          <span>{t("rfq.broadcast")}<span className="block text-xs text-ink-500">{t("rfq.broadcastHint")}</span></span>
        </label>
      )}

      <SubmitButton className="btn-primary" pendingText={t("rfq.pending")}>{t("rfq.submit")}</SubmitButton>
    </form>
  );
}
