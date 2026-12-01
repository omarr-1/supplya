"use client";

import { useActionState, useState } from "react";
import { registerAction } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { GOVERNORATES, SUPPLIER_TYPES } from "@/lib/constants";

export function RegisterForm({ initialType, categories, next }: { initialType: "BUYER" | "SUPPLIER"; categories: { value: string; label: string }[]; next?: string }) {
  const [state, action] = useActionState(registerAction, undefined);
  const [type, setType] = useState<"BUYER" | "SUPPLIER">((state?.values?.accountType as "BUYER" | "SUPPLIER") || initialType);
  return (
    <form action={action} className="mt-8 space-y-6" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <fieldset>
        <legend className="label">I want to</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["BUYER", "Source products", "Find suppliers, send RFQs and contact manufacturers."],
            ["SUPPLIER", "List my company", "Publish a factory profile and receive buyer leads."],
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
        <Field label="Full name" name="name" state={state} required autoComplete="name" />
        <Field label="Phone" name="phone" state={state} required type="tel" placeholder="+20 1xx xxx xxxx" autoComplete="tel" />
        <Field label="Work email" name="email" state={state} required type="email" autoComplete="email" />
        <Field label="Password" name="password" state={state} required type="password" hint="At least 8 characters, with a letter and a number" autoComplete="new-password" />
        {type === "BUYER" && <Field label="Company (optional)" name="company" state={state} className="sm:col-span-2" />}
      </div>

      {type === "SUPPLIER" && (
        <div className="card grid gap-4 p-6 sm:grid-cols-2">
          <p className="eyebrow sm:col-span-2">Company details</p>
          <Field label="Company name" name="companyName" state={state} required className="sm:col-span-2" />
          <Field label="Industry" name="industryId" as="select" options={categories} state={state} required />
          <Field label="Supplier type" name="supplierType" as="select" options={Object.entries(SUPPLIER_TYPES).map(([value, label]) => ({ value, label }))} state={state} required />
          <Field label="Governorate" name="governorate" as="select" options={GOVERNORATES.map((g) => ({ value: g, label: g }))} state={state} required />
          <p className="text-xs leading-relaxed text-ink-500 sm:col-span-2">
            Your profile stays private until the Supplya team reviews it. You can complete your profile and add listings straight away.
          </p>
        </div>
      )}

      <SubmitButton className="btn-primary w-full sm:w-auto" pendingText="Creating account…">
        {type === "SUPPLIER" ? "Create supplier account" : "Create buyer account"}
      </SubmitButton>
    </form>
  );
}
