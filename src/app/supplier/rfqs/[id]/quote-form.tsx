"use client";

import { useActionState } from "react";
import { respondRfqAction } from "@/app/actions/rfq";
import { Field, FormMessage, SubmitButton } from "@/components/form";

export function QuoteForm({ rfqId, d, updating }: { rfqId: string; d: { message: string; unitPrice: string; leadTimeDays: string; validUntil: string }; updating: boolean }) {
  const [state, action] = useActionState(respondRfqAction, undefined);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-3" noValidate>
      <div className="sm:col-span-3"><FormMessage state={state} /></div>
      <input type="hidden" name="rfqId" value={rfqId} />
      <Field label="Unit price (EGP)" name="unitPrice" type="number" step="0.01" min={0} state={state} defaultValue={d.unitPrice} hint="Optional" />
      <Field label="Lead time (days)" name="leadTimeDays" type="number" min={0} state={state} defaultValue={d.leadTimeDays} />
      <Field label="Quote valid until" name="validUntil" type="date" state={state} defaultValue={d.validUntil} />
      <Field label="Message to buyer" name="message" as="textarea" rows={6} state={state} defaultValue={d.message} required className="sm:col-span-3" placeholder="Pricing breakdown, payment terms, tooling costs, samples, delivery…" />
      <div className="sm:col-span-3"><SubmitButton pendingText="Sending…">{updating ? "Update quote" : "Send quote"}</SubmitButton></div>
    </form>
  );
}
