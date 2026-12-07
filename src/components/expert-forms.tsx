"use client";

import { useActionState } from "react";
import { createExpertRequestAction, expertMessageAction } from "@/app/actions/experts";
import { Field, FormMessage, SubmitButton } from "./form";
import { COMPANY_SIZES, EXPERT_AREAS, URGENCY } from "@/lib/constants";
import { useI18n } from "@/i18n/client";

type Defaults = { area: string; businessName: string; contactName: string; contactEmail: string; contactPhone: string };

export function ExpertRequestForm({ expertId, areas, defaults }: { expertId?: string; areas?: string[]; defaults: Defaults }) {
  const [state, action] = useActionState(createExpertRequestAction, undefined);
  const i = useI18n();
  const { t } = i;
  const areaOptions = (areas?.length ? areas : [...EXPERT_AREAS]).map((a) => ({ value: a, label: i.area(a) }));
  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage state={state} />
      {expertId && <input type="hidden" name="expertId" value={expertId} />}
      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("er.problem")}</p>
        <Field label={t("er.area")} name="area" as="select" options={areaOptions} state={state} defaultValue={defaults.area} required />
        <Field label={t("er.urgency")} name="urgency" as="select" options={URGENCY.map((u) => ({ value: u, label: i.tk(`urg.${u}`) ?? u }))} state={state} defaultValue="NORMAL" required />
        <Field label={t("er.title")} name="title" state={state} required placeholder={t("er.titlePh")} className="sm:col-span-2" dir="auto" />
        <Field label={t("er.description")} name="description" as="textarea" rows={7} state={state} required placeholder={t("er.descriptionPh")} className="sm:col-span-2" dir="auto" />
      </section>
      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <p className="eyebrow sm:col-span-2">{t("er.business")}</p>
        <Field label={t("er.businessName")} name="businessName" state={state} defaultValue={defaults.businessName} required />
        <Field label={t("er.companySize")} name="companySize" as="select" options={COMPANY_SIZES.map((c) => ({ value: c, label: c }))} state={state} />
        <Field label={t("er.budget")} name="budget" state={state} placeholder={t("er.budgetPh")} />
        <Field label={t("er.prefLang")} name="preferredLanguage" as="select" options={[{ value: "ar", label: t("lang.ar") }, { value: "en", label: t("lang.en") }]} state={state} defaultValue={i.locale} required />
      </section>
      <section className="card grid gap-4 p-6 sm:grid-cols-3">
        <p className="eyebrow sm:col-span-3">{t("er.contact")}</p>
        <Field label={t("er.contactName")} name="contactName" state={state} defaultValue={defaults.contactName} required />
        <Field label={t("er.email")} name="contactEmail" type="email" state={state} defaultValue={defaults.contactEmail} required dir="ltr" />
        <Field label={t("er.phone")} name="contactPhone" type="tel" state={state} defaultValue={defaults.contactPhone} required dir="ltr" />
      </section>
      <SubmitButton className="btn-primary" pendingText={t("er.pending")}>{t("er.submit")}</SubmitButton>
    </form>
  );
}

export function ExpertMessageForm({ requestId }: { requestId: string }) {
  const [state, action] = useActionState(expertMessageAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="space-y-3" noValidate key={state?.ok ? Date.now() : "form"}>
      <FormMessage state={state} />
      <input type="hidden" name="requestId" value={requestId} />
      <Field label={t("erd.message")} name="body" as="textarea" rows={4} state={state?.ok ? undefined : state} required dir="auto" />
      <SubmitButton className="btn-dark" pendingText={t("c.sending")}>{t("erd.sendMsg")}</SubmitButton>
    </form>
  );
}
