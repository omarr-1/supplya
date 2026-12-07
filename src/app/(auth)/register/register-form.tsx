"use client";

import { useActionState, useState } from "react";
import { registerAction } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { EXPERT_AREAS, GOVERNORATES, SUPPLIER_TYPE_KEYS } from "@/lib/constants";
import { useI18n } from "@/i18n/client";

type AccountType = "BUYER" | "SUPPLIER" | "EXPERT";

export function RegisterForm({ initialType, categories, next }: { initialType: AccountType; categories: { value: string; label: string }[]; next?: string }) {
  const [state, action] = useActionState(registerAction, undefined);
  const i = useI18n();
  const { t } = i;
  const [type, setType] = useState<AccountType>((state?.values?.accountType as AccountType) || initialType);
  const govs = GOVERNORATES.map((g) => ({ value: g, label: i.gov(g) }));
  return (
    <form action={action} className="mt-8 space-y-6" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <fieldset>
        <legend className="label">{t("reg.want")}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            ["BUYER", t("reg.buyerT"), t("reg.buyerB")],
            ["SUPPLIER", t("reg.supplierT"), t("reg.supplierB")],
            ["EXPERT", t("reg.expertT"), t("reg.expertB")],
          ] as const).map(([v, title, body]) => (
            <label key={v} className={`card cursor-pointer p-4 transition-colors ${type === v ? "border-ink-900 ring-1 ring-ink-900" : "hover:border-ink-400"}`}>
              <input type="radio" name="accountType" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
              <span className="block text-sm font-semibold">{title}</span>
              <span className="mt-1 block text-xs text-ink-500">{body}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="card grid gap-4 p-6 sm:grid-cols-2">
        <Field label={t("reg.name")} name="name" state={state} required autoComplete="name" />
        <Field label={t("reg.phone")} name="phone" state={state} required type="tel" placeholder="+20 1xx xxx xxxx" autoComplete="tel" dir="ltr" />
        <Field label={t("reg.email")} name="email" state={state} required type="email" autoComplete="email" dir="ltr" />
        <Field label={t("reg.password")} name="password" state={state} required type="password" hint={t("reg.passwordHint")} autoComplete="new-password" dir="ltr" />
        {type === "BUYER" && <Field label={t("reg.company")} name="company" state={state} className="sm:col-span-2" />}
      </div>

      {type === "SUPPLIER" && (
        <div className="card grid gap-4 p-6 sm:grid-cols-2">
          <p className="eyebrow sm:col-span-2">{t("reg.companyDetails")}</p>
          <Field label={t("reg.companyName")} name="companyName" state={state} required className="sm:col-span-2" />
          <Field label={t("c.industry")} name="industryId" as="select" options={categories} state={state} required />
          <Field label={t("reg.supplierType")} name="supplierType" as="select" options={SUPPLIER_TYPE_KEYS.map((k) => ({ value: k, label: i.stype(k) }))} state={state} required />
          <Field label={t("reg.governorate")} name="governorate" as="select" options={govs} state={state} required />
          <p className="text-xs leading-relaxed text-ink-500 sm:col-span-2">{t("reg.reviewNote")}</p>
        </div>
      )}

      {type === "EXPERT" && (
        <div className="card grid gap-4 p-6 sm:grid-cols-2">
          <p className="eyebrow sm:col-span-2">{t("reg.expertDetails")}</p>
          <Field label={t("reg.headline")} name="headline" state={state} required placeholder={t("reg.headlinePh")} className="sm:col-span-2" />
          <Field label={t("reg.mainArea")} name="area" as="select" options={EXPERT_AREAS.map((a) => ({ value: a, label: i.area(a) }))} state={state} required />
          <Field label={t("reg.governorate")} name="governorate" as="select" options={govs} state={state} required />
          <p className="text-xs leading-relaxed text-ink-500 sm:col-span-2">{t("reg.expertNote")}</p>
        </div>
      )}

      <SubmitButton className="btn-primary w-full sm:w-auto" pendingText={t("reg.pending")}>
        {type === "SUPPLIER" ? t("reg.submitSupplier") : type === "EXPERT" ? t("reg.submitExpert") : t("reg.submitBuyer")}
      </SubmitButton>
    </form>
  );
}
