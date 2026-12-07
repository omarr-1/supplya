"use client";

import { useActionState } from "react";
import { respondRfqAction } from "@/app/actions/rfq";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { useI18n } from "@/i18n/client";

export function QuoteForm({ rfqId, d, updating }: { rfqId: string; d: { message: string; unitPrice: string; leadTimeDays: string; validUntil: string }; updating: boolean }) {
  const [state, action] = useActionState(respondRfqAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-3" noValidate>
      <div className="sm:col-span-3"><FormMessage state={state} /></div>
      <input type="hidden" name="rfqId" value={rfqId} />
      <Field label={t("q.unitPrice")} name="unitPrice" type="number" step="0.01" min={0} state={state} defaultValue={d.unitPrice} hint={t("c.optional")} />
      <Field label={t("q.lead")} name="leadTimeDays" type="number" min={0} state={state} defaultValue={d.leadTimeDays} />
      <Field label={t("q.valid")} name="validUntil" type="date" state={state} defaultValue={d.validUntil} />
      <Field label={t("q.message")} name="message" as="textarea" rows={6} state={state} defaultValue={d.message} required className="sm:col-span-3" placeholder={t("q.messagePh")} dir="auto" />
      <div className="sm:col-span-3"><SubmitButton pendingText={t("c.sending")}>{updating ? t("q.update") : t("q.send")}</SubmitButton></div>
    </form>
  );
}
