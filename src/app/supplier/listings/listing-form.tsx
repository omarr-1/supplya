"use client";

import { useActionState, useState } from "react";
import { saveListingAction } from "@/app/actions/supplier";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { UNITS } from "@/lib/constants";
import { Icon } from "@/components/icons";
import { useI18n } from "@/i18n/client";

export type ListingDefaults = {
  id?: string; title: string; titleAr: string; type: string; categoryId: string; description: string; descriptionAr: string; capabilities: string; specs: { label: string; value: string }[];
  priceOnRequest: boolean; priceMin: string; priceMax: string; priceUnit: string; moq: string; moqUnit: string; leadTimeDays: string; status?: string;
  images: { id: string; url: string }[];
};

export function ListingForm({ d, categories }: { d: ListingDefaults; categories: { value: string; label: string }[] }) {
  const [state, action] = useActionState(saveListingAction, undefined);
  const i = useI18n();
  const { t } = i;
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
        <p className="eyebrow sm:col-span-2">{t("lf.basics")}</p>
        <Field label={t("lf.title")} name="title" state={state} defaultValue={d.title} required placeholder={t("lf.titlePh")} dir="auto" />
        <Field label={t("lf.titleAr")} name="titleAr" state={state} defaultValue={d.titleAr} hint={t("pe.arHint")} dir="rtl" lang="ar" />
        <Field label={t("lf.type")} name="type" as="select" options={[{ value: "PRODUCT", label: t("ltype.PRODUCT") }, { value: "SERVICE", label: t("ltype.SERVICE") }]} state={state} defaultValue={d.type} required />
        <Field label={t("lf.category")} name="categoryId" as="select" options={categories} state={state} defaultValue={d.categoryId} required />
        <Field label={t("lf.description")} name="description" as="textarea" rows={6} state={state} defaultValue={d.description} required className="sm:col-span-2" dir="auto" />
        <Field label={t("lf.descriptionAr")} name="descriptionAr" as="textarea" rows={5} state={state} defaultValue={d.descriptionAr} className="sm:col-span-2" hint={t("pe.arHint")} dir="rtl" lang="ar" />
        <Field label={t("lf.caps")} name="capabilities" as="textarea" rows={3} state={state} defaultValue={d.capabilities} className="sm:col-span-2" hint={t("lf.capsHint")} dir="auto" />
      </section>

      <section className="card p-6">
        <p className="eyebrow mb-4">{t("lf.specs")}</p>
        <div className="space-y-2">
          {specs.map((row, k) => (
            <div key={k} className="flex gap-2">
              <input name="specLabel" aria-label={t("lf.specLabelAria", { n: k + 1 })} className="input w-2/5" placeholder={t("lf.specLabelPh")} value={row.label} onChange={(e) => setSpecs(specs.map((r, j) => (j === k ? { ...r, label: e.target.value } : r)))} maxLength={60} dir="auto" />
              <input name="specValue" aria-label={t("lf.specValueAria", { n: k + 1 })} className="input flex-1" placeholder={t("lf.specValuePh")} value={row.value} onChange={(e) => setSpecs(specs.map((r, j) => (j === k ? { ...r, value: e.target.value } : r)))} maxLength={200} dir="auto" />
              <button type="button" className="btn-ghost btn-sm" aria-label={t("lf.removeSpec", { n: k + 1 })} onClick={() => setSpecs(specs.length > 1 ? specs.filter((_, j) => j !== k) : [{ label: "", value: "" }])}>
                <Icon name="x" size={16} />
              </button>
            </div>
          ))}
        </div>
        <FieldError state={state} name="specs" />
        {specs.length < 30 && (
          <button type="button" className="btn-outline btn-sm mt-3" onClick={() => setSpecs([...specs, { label: "", value: "" }])}><Icon name="plus" size={14} /> {t("lf.addRow")}</button>
        )}
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-3">
        <p className="eyebrow sm:col-span-3">{t("lf.pricing")}</p>
        <label className="flex items-center gap-2 text-sm sm:col-span-3">
          <input type="checkbox" name="priceOnRequest" checked={onRequest} onChange={(e) => setOnRequest(e.target.checked)} className="check" />
          {t("lf.por")}
        </label>
        {!onRequest && (
          <>
            <Field label={t("lf.priceFrom")} name="priceMin" type="number" step="0.01" min={0} state={state} defaultValue={d.priceMin} required />
            <Field label={t("lf.priceTo")} name="priceMax" type="number" step="0.01" min={0} state={state} defaultValue={d.priceMax} hint={t("lf.priceToHint")} />
            <Field label={t("lf.per")} name="priceUnit" state={state} defaultValue={d.priceUnit} placeholder={t("lf.perPh")} />
          </>
        )}
        <Field label={t("lf.moq")} name="moq" type="number" min={1} state={state} defaultValue={d.moq} />
        <Field label={t("lf.moqUnit")} name="moqUnit" as="select" options={UNITS.map((u) => ({ value: u, label: i.f.unit(u) }))} state={state} defaultValue={d.moqUnit} />
        <Field label={t("lf.lead")} name="leadTimeDays" type="number" min={0} state={state} defaultValue={d.leadTimeDays} />
      </section>

      <section className="card p-6">
        <p className="eyebrow mb-4">{t("lf.images")}</p>
        {d.images.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-3">
            {d.images.map((img) => (
              <li key={img.id} className="w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-20 w-28 rounded-[4px] border border-ink-200 object-cover" />
                <label className="mt-1 flex items-center gap-1.5 text-xs text-ink-600"><input type="checkbox" name="removeImage" value={img.id} className="check" /> {t("c.remove")}</label>
              </li>
            ))}
          </ul>
        )}
        <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label={t("lf.uploadImages")} className="block w-full text-sm file:me-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
        {state?.errors?.images ? <FieldError state={state} name="images" /> : <p className="hint">{t("lf.imagesHint")}</p>}
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ink-200 pt-4">
        {willReview && <p className="me-auto text-xs text-ink-500">{t("lf.reviewNote")}</p>}
        <SubmitButton className="btn-outline" name="submit" value="draft" pendingText={t("c.saving")}>{t("lf.saveDraft")}</SubmitButton>
        <SubmitButton className="btn-primary" name="submit" value="publish" pendingText={t("lf.submitting")}>{t("lf.submit")}</SubmitButton>
      </div>
    </form>
  );
}
