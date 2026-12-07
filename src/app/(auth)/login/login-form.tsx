"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { useI18n } from "@/i18n/client";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="mt-6 space-y-4" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label={t("login.email")} name="email" type="email" state={state} required autoComplete="email" dir="ltr" />
      <Field label={t("login.password")} name="password" type="password" state={state} required autoComplete="current-password" dir="ltr" />
      <SubmitButton className="btn-primary w-full" pendingText={t("login.pending")}>{t("login.title")}</SubmitButton>
    </form>
  );
}
