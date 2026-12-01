"use client";

import { useActionState } from "react";
import { createRfqAction } from "@/app/actions/rfq";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { GOVERNORATES, UNITS } from "@/lib/constants";

type Defaults = { title: string; categoryId: string; unit: string; contactName: string; contactEmail: string; contactPhone: string; contactCompany: string };

export function RfqForm({ categories, defaults, targetSupplierId, listingId }: { categories: { value: string; label: string }[]; defaults: Defaults; targetSupplierId?: string; listingId?: string }) {
  const [state, action] = useActionState(createRfqAction, undefined);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {targetSupplierId && <input type="hidden" name="targetSupplierId" value={targetSupplierId} />}
      {listingId && <input type="hidden" name="listingId" value={listingId} />}

      <section className="card grid gap-4 p-6 sm:grid-cols-6">
        <p className="eyebrow sm:col-span-6">What do you need?</p>
        <Field label="Product or service" name="title" state={state} defaultValue={defaults.title} required className="sm:col-span-6" placeholder="e.g. Corrugated cartons 40×30×30 cm, 5-ply" />
        <Field label="Category" name="categoryId" as="select" options={categories} state={state} defaultValue={defaults.categoryId} required className="sm:col-span-6" />
        <Field label="Quantity" name="quantity" type="number" min={1} state={state} required className="sm:col-span-3" />
        <Field label="Unit" name="unit" as="select" options={UNITS.map((u) => ({ value: u, label: u }))} state={state} defaultValue={defaults.unit} required className="sm:col-span-3" />
        <Field label="Technical specifications" name="specs" as="textarea" rows={5} state={state} className="sm:col-span-6" placeholder="Materials, dimensions, tolerances, standards, colours, packaging…" />
        <div className="sm:col-span-6">
          <label htmlFor="f-attachments" className="label">Attachments</label>
          <input id="f-attachments" name="attachments" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx,.zip" className="block w-full text-sm file:mr-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm hover:file:border-ink-400" aria-invalid={state?.errors?.attachments ? true : undefined} />
          {state?.errors?.attachments ? <p className="error">{state.errors.attachments}</p> : <p className="hint">Drawings, photos or spec sheets. PDF, images, DOCX, XLSX or ZIP; up to 5 files. Only you and recipient suppliers can download them.</p>}
        </div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Delivery</p>
        <Field label="Needed by" name="deadline" type="date" min={tomorrow} state={state} />
        <Field label="Delivery governorate" name="deliveryGovernorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: g }))} state={state} />
        <Field label="Notes" name="notes" as="textarea" rows={3} state={state} className="sm:col-span-2" placeholder="Payment terms you prefer, samples needed, certifications required…" />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Your contact details</p>
        <Field label="Contact name" name="contactName" state={state} defaultValue={defaults.contactName} required />
        <Field label="Company" name="contactCompany" state={state} defaultValue={defaults.contactCompany} />
        <Field label="Email" name="contactEmail" type="email" state={state} defaultValue={defaults.contactEmail} required />
        <Field label="Phone" name="contactPhone" type="tel" state={state} defaultValue={defaults.contactPhone} required />
        <p className="text-xs text-ink-500 sm:col-span-2">Shared only with the suppliers that receive this RFQ.</p>
      </section>

      {targetSupplierId && (
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="broadcast" defaultChecked={state?.values?.broadcast === "on"} className="mt-0.5 h-4 w-4 accent-ink-900" />
          <span>Also send to other relevant suppliers in this industry<span className="block text-xs text-ink-500">Get more quotes to compare.</span></span>
        </label>
      )}

      <SubmitButton className="btn-primary" pendingText="Posting RFQ…">Post RFQ</SubmitButton>
    </form>
  );
}
