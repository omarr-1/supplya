"use client";

import { useActionState } from "react";
import { updateAccountAction } from "@/app/actions/buyer";
import { Field, FormMessage, SubmitButton } from "./form";
import { useI18n } from "@/i18n/client";

export function AccountForm({ defaults }: { defaults: { name: string; phone: string; company: string } }) {
  const [state, action] = useActionState(updateAccountAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="card max-w-xl space-y-4 p-6" noValidate>
      <FormMessage state={state} />
      <Field label={t("acc.name")} name="name" state={state} defaultValue={defaults.name} required />
      <Field label={t("acc.phone")} name="phone" type="tel" state={state} defaultValue={defaults.phone} required dir="ltr" />
      <Field label={t("acc.company")} name="company" state={state} defaultValue={defaults.company} />
      <SubmitButton>{t("c.saveChanges")}</SubmitButton>
    </form>
  );
}
