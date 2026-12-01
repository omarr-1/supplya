"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/supplier";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { EMPLOYEE_RANGES, GOVERNORATES, SUPPLIER_TYPES, UNITS } from "@/lib/constants";

type S = Record<
  "name" | "tagline" | "description" | "industryId" | "supplierType" | "governorate" | "city" | "address" | "yearEstablished" | "employees" | "capabilities" |
  "productsSummary" | "certifications" | "exportMarkets" | "moq" | "moqUnit" | "phone" | "email" | "website" | "whatsapp" | "logoUrl" | "coverUrl",
  string
>;

function ImageInput({ name, label, current, hint, error }: { name: string; label: string; current: string; hint: string; error?: string }) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      <div className="flex items-center gap-4">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt="" className={`${name === "logo" ? "h-16 w-16 object-contain" : "h-16 w-28 object-cover"} rounded-[4px] border border-ink-200`} />
        ) : (
          <div className={`${name === "logo" ? "h-16 w-16" : "h-16 w-28"} hatch rounded-[4px] border border-dashed border-ink-300`} />
        )}
        <div className="min-w-0 flex-1">
          <input id={`f-${name}`} name={name} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
          {current && (
            <label className="mt-1.5 flex items-center gap-2 text-xs text-ink-600">
              <input type="checkbox" name={name === "logo" ? "removeLogo" : "removeCover"} className="accent-ink-900" /> Remove current image
            </label>
          )}
        </div>
      </div>
      {error ? <p className="error">{error}</p> : <p className="hint">{hint}</p>}
    </div>
  );
}

export function ProfileForm({ s, categories, action: serverAction = updateProfileAction, supplierId }: {
  s: S; categories: { value: string; label: string }[]; action?: typeof updateProfileAction; supplierId?: string;
}) {
  const [state, action] = useActionState(serverAction, undefined);
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {supplierId && <input type="hidden" name="supplierId" value={supplierId} />}
      <section className="card grid gap-5 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Branding</p>
        <ImageInput name="logo" label="Logo" current={s.logoUrl} hint="Square, JPG/PNG/WebP, max 5 MB" error={state?.errors?.logo} />
        <ImageInput name="cover" label="Cover image" current={s.coverUrl} hint="Wide photo of your facility, e.g. 1600×600" error={state?.errors?.cover} />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Company</p>
        <Field label="Company name" name="name" state={state} defaultValue={s.name} required />
        <Field label="Tagline" name="tagline" state={state} defaultValue={s.tagline} placeholder="One line on what you make" />
        <Field label="Industry" name="industryId" as="select" options={categories} state={state} defaultValue={s.industryId} required />
        <Field label="Supplier type" name="supplierType" as="select" options={Object.entries(SUPPLIER_TYPES).map(([value, label]) => ({ value, label }))} state={state} defaultValue={s.supplierType} required />
        <Field label="Description" name="description" as="textarea" rows={6} state={state} defaultValue={s.description} required className="sm:col-span-2" hint="At least 30 characters. History, facilities, markets you serve." />
        <Field label="Year established" name="yearEstablished" type="number" state={state} defaultValue={s.yearEstablished} />
        <Field label="Employees" name="employees" as="select" options={EMPLOYEE_RANGES.map((e) => ({ value: e, label: e }))} state={state} defaultValue={s.employees} />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Capabilities</p>
        <Field label="Main products & services" name="productsSummary" as="textarea" rows={4} state={state} defaultValue={s.productsSummary} hint="One per line" />
        <Field label="Manufacturing capabilities" name="capabilities" as="textarea" rows={4} state={state} defaultValue={s.capabilities} hint="One per line, e.g. “CNC turning up to Ø 600 mm”" />
        <Field label="Certifications" name="certifications" state={state} defaultValue={s.certifications} hint="Comma separated, e.g. ISO 9001:2015, Halal" />
        <Field label="Export markets" name="exportMarkets" state={state} defaultValue={s.exportMarkets} hint="Comma separated" />
        <Field label="Typical minimum order" name="moq" type="number" min={1} state={state} defaultValue={s.moq} />
        <Field label="MOQ unit" name="moqUnit" as="select" options={UNITS.map((u) => ({ value: u, label: u }))} state={state} defaultValue={s.moqUnit} />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">Location & contact</p>
        <Field label="Governorate" name="governorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: g }))} state={state} defaultValue={s.governorate} required />
        <Field label="City / industrial zone" name="city" state={state} defaultValue={s.city} />
        <Field label="Address" name="address" state={state} defaultValue={s.address} className="sm:col-span-2" />
        <Field label="Phone" name="phone" type="tel" state={state} defaultValue={s.phone} />
        <Field label="WhatsApp" name="whatsapp" type="tel" state={state} defaultValue={s.whatsapp} />
        <Field label="Sales email" name="email" type="email" state={state} defaultValue={s.email} />
        <Field label="Website" name="website" type="url" state={state} defaultValue={s.website} placeholder="https://" />
      </section>
      <div className="sticky bottom-0 -mx-1 flex justify-end border-t border-ink-200 bg-ink-50/95 px-1 py-3">
        <SubmitButton>Save profile</SubmitButton>
      </div>
    </form>
  );
}
