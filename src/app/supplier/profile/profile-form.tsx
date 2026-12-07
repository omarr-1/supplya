"use client";

import { useActionState, useState } from "react";
import { updateProfileAction } from "@/app/actions/supplier";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { DAYS, EMPLOYEE_RANGES, GOVERNORATES, SUPPLIER_TYPE_KEYS, UNITS } from "@/lib/constants";
import { useI18n } from "@/i18n/client";

import type { ProfileValues } from "@/lib/profile-defaults";

const PRESETS = ["#0A8F62", "#16181B", "#1F4E79", "#8A3B12", "#6B2C91", "#B8860B", "#C0392B", "#0E7490"];

function ImageInput({ name, label, current, hint, state }: { name: string; label: string; current: string; hint: string; state: Parameters<typeof FieldError>[0]["state"] }) {
  const { t } = useI18n();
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
          <input id={`f-${name}`} name={name} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:me-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
          {current && (
            <label className="mt-1.5 flex items-center gap-2 text-xs text-ink-600">
              <input type="checkbox" name={name === "logo" ? "removeLogo" : "removeCover"} className="check" /> {t("pe.removeImage")}
            </label>
          )}
        </div>
      </div>
      {state?.errors?.[name] ? <FieldError state={state} name={name} /> : <p className="hint">{hint}</p>}
    </div>
  );
}

export function ProfileForm({ s, categories, action: serverAction = updateProfileAction, supplierId }: {
  s: ProfileValues; categories: { value: string; label: string }[]; action?: typeof updateProfileAction; supplierId?: string;
}) {
  const [state, action] = useActionState(serverAction, undefined);
  const i = useI18n();
  const { t } = i;
  const v = (k: keyof ProfileValues) => state?.values?.[k] ?? s[k];
  const [color, setColor] = useState(v("brandColor"));
  const days = v("hoursDays").split(",").filter(Boolean).map(Number);
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {supplierId && <input type="hidden" name="supplierId" value={supplierId} />}
      <section className="card grid gap-5 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.branding")}</p>
        <ImageInput name="logo" label={t("pe.logo")} current={s.logoUrl} hint={t("pe.logoHint")} state={state} />
        <ImageInput name="cover" label={t("pe.cover")} current={s.coverUrl} hint={t("pe.coverHint")} state={state} />
        <div className="sm:col-span-2">
          <label htmlFor="f-brandColor" className="label">{t("pe.brandColor")}</label>
          <div className="flex flex-wrap items-center gap-2">
            <input type="color" aria-label={t("pe.brandColor")} value={color || "#0A8F62"} onChange={(e) => setColor(e.target.value.toUpperCase())} className="h-10 w-12 cursor-pointer rounded-[4px] border border-ink-200 bg-white p-1" />
            <input id="f-brandColor" name="brandColor" value={color} onChange={(e) => setColor(e.target.value)} placeholder="#0A8F62" className="input w-32 font-mono" dir="ltr" aria-invalid={state?.errors?.brandColor ? true : undefined} />
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button key={p} type="button" onClick={() => setColor(p)} aria-label={p} className={`h-8 w-8 rounded-full border-2 ${color.toUpperCase() === p ? "border-ink-900" : "border-white ring-1 ring-ink-200"}`} style={{ background: p }} />
              ))}
            </div>
            {color && <button type="button" className="btn-ghost btn-sm" onClick={() => setColor("")}>{t("pe.useDefault")}</button>}
          </div>
          {state?.errors?.brandColor ? <FieldError state={state} name="brandColor" /> : <p className="hint">{t("pe.brandColorHint")}</p>}
        </div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.company")}</p>
        <Field label={t("pe.name")} name="name" state={state} defaultValue={s.name} required />
        <Field label={t("pe.nameAr")} name="nameAr" state={state} defaultValue={s.nameAr} dir="rtl" lang="ar" hint={t("pe.arHint")} />
        <Field label={t("pe.tagline")} name="tagline" state={state} defaultValue={s.tagline} placeholder={t("pe.taglinePh")} />
        <Field label={t("pe.taglineAr")} name="taglineAr" state={state} defaultValue={s.taglineAr} dir="rtl" lang="ar" />
        <Field label={t("pe.industry")} name="industryId" as="select" options={categories} state={state} defaultValue={s.industryId} required />
        <Field label={t("pe.supplierType")} name="supplierType" as="select" options={SUPPLIER_TYPE_KEYS.map((k) => ({ value: k, label: i.stype(k) }))} state={state} defaultValue={s.supplierType} required />
        <Field label={t("pe.description")} name="description" as="textarea" rows={6} state={state} defaultValue={s.description} required className="sm:col-span-2" hint={t("pe.descriptionHint")} dir="auto" />
        <Field label={t("pe.descriptionAr")} name="descriptionAr" as="textarea" rows={6} state={state} defaultValue={s.descriptionAr} className="sm:col-span-2" hint={t("pe.arHint")} dir="rtl" lang="ar" />
        <Field label={t("pe.year")} name="yearEstablished" type="number" state={state} defaultValue={s.yearEstablished} />
        <Field label={t("pe.employees")} name="employees" as="select" options={EMPLOYEE_RANGES.map((e) => ({ value: e, label: e }))} state={state} defaultValue={s.employees} />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.capabilities")}</p>
        <Field label={t("pe.products")} name="productsSummary" as="textarea" rows={4} state={state} defaultValue={s.productsSummary} hint={t("pe.oneLine")} dir="auto" />
        <Field label={t("pe.capsLabel")} name="capabilities" as="textarea" rows={4} state={state} defaultValue={s.capabilities} hint={t("pe.capsHint")} dir="auto" />
        <Field label={t("pe.certs")} name="certifications" state={state} defaultValue={s.certifications} hint={t("pe.certsHint")} dir="auto" />
        <Field label={t("pe.markets")} name="exportMarkets" state={state} defaultValue={s.exportMarkets} hint={t("pe.comma")} dir="auto" />
        <Field label={t("pe.moq")} name="moq" type="number" min={1} state={state} defaultValue={s.moq} />
        <Field label={t("pe.moqUnit")} name="moqUnit" as="select" options={UNITS.map((u) => ({ value: u, label: i.f.unit(u) }))} state={state} defaultValue={s.moqUnit} />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.location")}</p>
        <Field label={t("pe.gov")} name="governorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) }))} state={state} defaultValue={s.governorate} required />
        <Field label={t("pe.city")} name="city" state={state} defaultValue={s.city} />
        <Field label={t("pe.address")} name="address" state={state} defaultValue={s.address} className="sm:col-span-2" dir="auto" />
        <Field label={t("pe.phone")} name="phone" type="tel" state={state} defaultValue={s.phone} dir="ltr" />
        <Field label={t("pe.whatsapp")} name="whatsapp" type="tel" state={state} defaultValue={s.whatsapp} dir="ltr" />
        <Field label={t("pe.email")} name="email" type="email" state={state} defaultValue={s.email} dir="ltr" />
        <Field label={t("pe.website")} name="website" type="url" state={state} defaultValue={s.website} placeholder="https://" dir="ltr" />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.social")}</p>
        <Field label="LinkedIn" name="linkedinUrl" type="url" state={state} defaultValue={s.linkedinUrl} placeholder="https://linkedin.com/company/…" dir="ltr" />
        <Field label="Facebook" name="facebookUrl" type="url" state={state} defaultValue={s.facebookUrl} placeholder="https://facebook.com/…" dir="ltr" />
        <Field label="Instagram" name="instagramUrl" type="url" state={state} defaultValue={s.instagramUrl} placeholder="https://instagram.com/…" dir="ltr" />
        <Field label="YouTube" name="youtubeUrl" type="url" state={state} defaultValue={s.youtubeUrl} placeholder="https://youtube.com/@…" dir="ltr" />
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("pe.hours")}</p>
        <fieldset className="sm:col-span-2">
          <legend className="label">{t("pe.openDays")}</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d) => (
              <label key={d} className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-ink-200 px-3 py-2 text-sm has-[:checked]:border-ink-900 has-[:checked]:bg-ink-50">
                <input type="checkbox" name="hoursDays" value={d} defaultChecked={days.includes(d)} className="check" />{i.tk(`day.${d}`)}
              </label>
            ))}
          </div>
          <p className="hint">{t("pe.hoursHint")}</p>
        </fieldset>
        <Field label={t("pe.opens")} name="hoursOpen" type="time" state={state} defaultValue={s.hoursOpen} />
        <Field label={t("pe.closes")} name="hoursClose" type="time" state={state} defaultValue={s.hoursClose} />
      </section>

      <div className="sticky bottom-0 -mx-1 flex justify-end border-t border-ink-200 bg-ink-50/95 px-1 py-3">
        <SubmitButton>{t("pe.save")}</SubmitButton>
      </div>
    </form>
  );
}
