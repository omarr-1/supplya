"use client";

import { useActionState } from "react";
import { createInquiryAction, replyInquiryAction } from "@/app/actions/buyer";
import { Field, FormMessage, SubmitButton } from "./form";
import { useI18n } from "@/i18n/client";

export function InquiryForm({ supplierId, listingId, defaultSubject }: { supplierId: string; listingId?: string; defaultSubject?: string }) {
  const [state, action] = useActionState(createInquiryAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="space-y-3" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="supplierId" value={supplierId} />
      {listingId && <input type="hidden" name="listingId" value={listingId} />}
      <Field label={t("inq.subject")} name="subject" state={state} defaultValue={defaultSubject} required />
      <Field label={t("inq.message")} name="body" as="textarea" rows={5} state={state} required placeholder={t("inq.ph")} dir="auto" />
      <SubmitButton className="btn-dark w-full" pendingText={t("c.sending")}>{t("inq.send")}</SubmitButton>
    </form>
  );
}

export function ReplyForm({ inquiryId, as }: { inquiryId: string; as: "buyer" | "supplier" }) {
  const [state, action] = useActionState(replyInquiryAction, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="space-y-3" noValidate key={state?.ok ? Date.now() : "form"}>
      <FormMessage state={state} />
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <input type="hidden" name="as" value={as} />
      <Field label={t("inq.reply")} name="body" as="textarea" rows={4} state={state?.ok ? undefined : state} required dir="auto" />
      <SubmitButton className="btn-dark" pendingText={t("c.sending")}>{t("inq.sendReply")}</SubmitButton>
    </form>
  );
}
