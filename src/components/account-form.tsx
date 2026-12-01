"use client";

import { useActionState } from "react";
import { updateAccountAction } from "@/app/actions/buyer";
import { Field, FormMessage, SubmitButton } from "./form";

export function AccountForm({ defaults }: { defaults: { name: string; phone: string; company: string } }) {
  const [state, action] = useActionState(updateAccountAction, undefined);
  return (
    <form action={action} className="card max-w-xl space-y-4 p-6" noValidate>
      <FormMessage state={state} />
      <Field label="Full name" name="name" state={state} defaultValue={defaults.name} required />
      <Field label="Phone" name="phone" type="tel" state={state} defaultValue={defaults.phone} required />
      <Field label="Company" name="company" state={state} defaultValue={defaults.company} />
      <SubmitButton>Save changes</SubmitButton>
    </form>
  );
}
