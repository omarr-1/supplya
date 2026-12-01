"use client";

import { useActionState, useState } from "react";
import { saveListingAction } from "@/app/actions/supplier";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { UNITS } from "@/lib/constants";
import { Icon } from "@/components/icons";

export type ListingDefaults = {
  id?: string; title: string; type: string; categoryId: string; description: string; capabilities: string; specs: { label: string; value: string }[];
  priceOnRequest: boolean; priceMin: string; priceMax: string; priceUnit: string; moq: string; moqUnit: string; leadTimeDays: string; status?: string;
  images: { id: string; url: string }[];
};

export function ListingForm({ d, categories }: { d: ListingDefaults; categories: { value: string; label: string }[] }) {
  const [state, action] = useActionState(saveListingAction, undefined);
  const initialSpecs = (() => {
    try {
      if (state?.values?.specsJson) return JSON.parse(state.values.specsJson) as { label: string; value: string }[];
    } catch {}
    return d.specs.length ? d.specs : [{ label: "", value: "" }];
  })();
  const [specs, setSpecs] = useState(initialSpecs);
  const [onRequest, setOnRequest] = useState(state?.values ? state.values.priceOnRequest === "on" : d.priceOnRequest);
  const willReview = d.status === "APPROVED";

  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {d.id && <input type="hidden" name="listingId" value={d.id} />}

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Basics</p>
        <Field label="Title" name="title" state={state} defaultValue={d.title} required className="sm:col-span-2" placeholder="e.g. 5-ply export carton, custom printed" />
        <Field label="Listing type" name="type" as="select" options={[{ value: "PRODUCT", label: "Standard product" }, { value: "SERVICE", label: "Custom manufacturing / service" }]} state={state} defaultValue={d.type} required />
        <Field label="Category" name="categoryId" as="select" options={categories} state={state} defaultValue={d.categoryId} required />
        <Field label="Description" name="description" as="textarea" rows={6} state={state} defaultValue={d.description} required className="sm:col-span-2" />
        <Field label="Capabilities" name="capabilities" as="textarea" rows={3} state={state} defaultValue={d.capabilities} className="sm:col-span-2" hint="Optional, one per line: customisation, finishes, certifications…" />
      </section>

      <section className="card p-6">
        <p className="eyebrow mb-4">Specifications</p>
        <div className="space-y-2">
          {specs.map((row, i) => (
            <div key={i} className="flex gap-2">
              <input name="specLabel" aria-label={`Specification ${i + 1} label`} className="input w-2/5" placeholder="e.g. Material" value={row.label} onChange={(e) => setSpecs(specs.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))} maxLength={60} />
              <input name="specValue" aria-label={`Specification ${i + 1} value`} className="input flex-1" placeholder="e.g. Food-grade HDPE" value={row.value} onChange={(e) => setSpecs(specs.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))} maxLength={200} />
              <button type="button" className="btn-ghost btn-sm" aria-label={`Remove specification ${i + 1}`} onClick={() => setSpecs(specs.length > 1 ? specs.filter((_, j) => j !== i) : [{ label: "", value: "" }])}>
                <Icon name="x" size={16} />
              </button>
            </div>
          ))}
        </div>
        {state?.errors?.specs && <p className="error">{state.errors.specs}</p>}
        {specs.length < 30 && (
          <button type="button" className="btn-outline btn-sm mt-3" onClick={() => setSpecs([...specs, { label: "", value: "" }])}><Icon name="plus" size={14} /> Add row</button>
        )}
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-3">
        <p className="eyebrow sm:col-span-3">Pricing & order terms</p>
        <label className="flex items-center gap-2 text-sm sm:col-span-3">
          <input type="checkbox" name="priceOnRequest" checked={onRequest} onChange={(e) => setOnRequest(e.target.checked)} className="h-4 w-4 accent-ink-900" />
          Price on request
        </label>
        {!onRequest && (
          <>
            <Field label="Price from (EGP)" name="priceMin" type="number" step="0.01" min={0} state={state} defaultValue={d.priceMin} required />
            <Field label="Price to (EGP)" name="priceMax" type="number" step="0.01" min={0} state={state} defaultValue={d.priceMax} hint="Optional, for a range" />
            <Field label="Per" name="priceUnit" state={state} defaultValue={d.priceUnit} placeholder="piece, kg, ton…" />
          </>
        )}
        <Field label="Minimum order quantity" name="moq" type="number" min={1} state={state} defaultValue={d.moq} />
        <Field label="MOQ unit" name="moqUnit" as="select" options={UNITS.map((u) => ({ value: u, label: u }))} state={state} defaultValue={d.moqUnit} />
        <Field label="Lead time (days)" name="leadTimeDays" type="number" min={0} state={state} defaultValue={d.leadTimeDays} />
      </section>

      <section className="card p-6">
        <p className="eyebrow mb-4">Images</p>
        {d.images.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-3">
            {d.images.map((img) => (
              <li key={img.id} className="w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-20 w-28 rounded-[4px] border border-ink-200 object-cover" />
                <label className="mt-1 flex items-center gap-1.5 text-xs text-ink-600"><input type="checkbox" name="removeImage" value={img.id} className="accent-ink-900" /> Remove</label>
              </li>
            ))}
          </ul>
        )}
        <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Upload images" className="block w-full text-sm file:mr-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
        {state?.errors?.images ? <p className="error">{state.errors.images}</p> : <p className="hint">Up to 6 images. JPG, PNG or WebP, max 5 MB each. The first image is the cover.</p>}
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ink-200 pt-4">
        {willReview && <p className="mr-auto text-xs text-ink-500">Saving changes sends this live listing back for review; it is hidden until approved.</p>}
        <SubmitButton className="btn-outline" name="submit" value="draft" pendingText="Saving…">Save as draft</SubmitButton>
        <SubmitButton className="btn-primary" name="submit" value="publish" pendingText="Submitting…">Submit for review</SubmitButton>
      </div>
    </form>
  );
}
