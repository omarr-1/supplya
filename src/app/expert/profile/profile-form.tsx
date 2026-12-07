"use client";

import { useActionState } from "react";
import { updateExpertProfileAction } from "@/app/actions/experts";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { EXPERT_AREAS, GOVERNORATES, RATE_TYPES } from "@/lib/constants";
import { useI18n } from "@/i18n/client";

type E = {
  name: string; headline: string; headlineAr: string; bio: string; bioAr: string; avatarUrl: string; specialties: string; industries: string; languages: string;
  governorate: string; city: string; yearsExperience: string; rateType: string; rateMin: string; rateMax: string; freeConsultation: boolean;
  linkedinUrl: string; website: string; phone: string; email: string;
};

export function ExpertProfileForm({ e }: { e: E }) {
  const [state, action] = useActionState(updateExpertProfileAction, undefined);
  const i = useI18n();
  const { t } = i;
  const chosenAreas = (state?.values?.specialties ?? e.specialties).split(",").filter(Boolean);
  const chosenLangs = (state?.values?.languages ?? e.languages).split(",").filter(Boolean);
  const free = state?.values ? state.values.freeConsultation === "on" : e.freeConsultation;
  return (
    <form action={action} className="space-y-6" noValidate key={state?.values ? JSON.stringify(state.values).length : "init"}>
      <FormMessage state={state} />
      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="f-avatar" className="label">{t("xp.photo")}</label>
          <div className="flex items-center gap-4">
            {e.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={e.avatarUrl} alt="" className="h-16 w-16 rounded-full border border-ink-200 object-cover" />
            ) : (
              <div className="hatch h-16 w-16 rounded-full border border-dashed border-ink-300" />
            )}
            <div className="min-w-0 flex-1">
              <input id="f-avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:me-3 file:rounded-[4px] file:border file:border-ink-200 file:bg-white file:px-3 file:py-1.5 file:text-sm" />
              {e.avatarUrl && <label className="mt-1.5 flex items-center gap-2 text-xs text-ink-600"><input type="checkbox" name="removeAvatar" className="check" /> {t("pe.removeImage")}</label>}
            </div>
          </div>
          {state?.errors?.avatar ? <FieldError state={state} name="avatar" /> : <p className="hint">{t("xp.photoHint")}</p>}
        </div>
        <Field label={t("xp.name")} name="name" state={state} defaultValue={e.name} required />
        <Field label={t("xp.years")} name="yearsExperience" type="number" min={0} max={60} state={state} defaultValue={e.yearsExperience} />
        <Field label={t("xp.headline")} name="headline" state={state} defaultValue={e.headline} required className="sm:col-span-2" />
        <Field label={t("xp.headlineAr")} name="headlineAr" state={state} defaultValue={e.headlineAr} hint={t("pe.arHint")} className="sm:col-span-2" dir="rtl" lang="ar" />
        <Field label={t("xp.bio")} name="bio" as="textarea" rows={6} state={state} defaultValue={e.bio} required hint={t("xp.bioHint")} className="sm:col-span-2" dir="auto" />
        <Field label={t("xp.bioAr")} name="bioAr" as="textarea" rows={6} state={state} defaultValue={e.bioAr} hint={t("pe.arHint")} className="sm:col-span-2" dir="rtl" lang="ar" />
      </section>

      <section className="card grid gap-5 p-6 sm:grid-cols-2">
        <fieldset className="sm:col-span-2">
          <legend className="label">{t("xp.areas")} <span className="text-accent">*</span></legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {EXPERT_AREAS.map((a) => (
              <label key={a} className="flex items-center gap-2 text-sm"><input type="checkbox" name="specialties" value={a} defaultChecked={chosenAreas.includes(a)} className="check" />{i.area(a)}</label>
            ))}
          </div>
          {state?.errors?.specialties ? <FieldError state={state} name="specialties" /> : <p className="hint">{t("xp.areasHint")}</p>}
        </fieldset>
        <Field label={t("xp.industries")} name="industries" state={state} defaultValue={e.industries} hint={t("pe.comma")} className="sm:col-span-2" dir="auto" />
        <fieldset>
          <legend className="label">{t("xp.languages")}</legend>
          <div className="flex gap-4">
            {(["ar", "en"] as const).map((l) => <label key={l} className="flex items-center gap-2 text-sm"><input type="checkbox" name="languages" value={l} defaultChecked={chosenLangs.includes(l)} className="check" />{t(l === "ar" ? "lang.ar" : "lang.en")}</label>)}
          </div>
          <FieldError state={state} name="languages" />
        </fieldset>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-3">
        <p className="eyebrow sm:col-span-3">{t("xp.rates")}</p>
        <Field label={t("xp.rateType")} name="rateType" as="select" options={RATE_TYPES.map((r) => ({ value: r, label: i.tk(`rateType.${r}`) ?? r }))} state={state} defaultValue={e.rateType} required />
        <Field label={t("xp.rateMin")} name="rateMin" type="number" min={0} step="1" state={state} defaultValue={e.rateMin} />
        <Field label={t("xp.rateMax")} name="rateMax" type="number" min={0} step="1" state={state} defaultValue={e.rateMax} />
        <label className="flex items-center gap-2 text-sm sm:col-span-3"><input type="checkbox" name="freeConsultation" defaultChecked={free} className="check" /> {t("xp.free")}</label>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("xp.location")}</p>
        <Field label={t("pe.gov")} name="governorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) }))} state={state} defaultValue={e.governorate} required />
        <Field label={t("pe.city")} name="city" state={state} defaultValue={e.city} />
        <Field label={t("pe.phone")} name="phone" type="tel" state={state} defaultValue={e.phone} dir="ltr" />
        <Field label={t("pe.email")} name="email" type="email" state={state} defaultValue={e.email} dir="ltr" />
        <Field label={t("xp.linkedin")} name="linkedinUrl" type="url" state={state} defaultValue={e.linkedinUrl} placeholder="https://" dir="ltr" />
        <Field label={t("pe.website")} name="website" type="url" state={state} defaultValue={e.website} placeholder="https://" dir="ltr" />
      </section>
      <div className="sticky bottom-0 -mx-1 flex justify-end border-t border-ink-200 bg-ink-50/95 px-1 py-3">
        <SubmitButton>{t("xp.save")}</SubmitButton>
      </div>
    </form>
  );
}
