"use client";

import { useActionState, useState } from "react";
import { deleteSectionAction, moveSectionAction, saveSectionAction } from "@/app/actions/supplier";
import { ConfirmButton, Field, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { useI18n } from "@/i18n/client";

type Section = { id: string; title: string; titleAr: string; body: string; bodyAr: string };

function SectionForm({ s, onDone }: { s?: Section; onDone?: () => void }) {
  const [state, action] = useActionState(async (prev: Parameters<typeof saveSectionAction>[0], fd: FormData) => {
    const res = await saveSectionAction(prev, fd);
    if (res?.ok) onDone?.();
    return res;
  }, undefined);
  const { t } = useI18n();
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2" noValidate key={state?.ok && !s ? Date.now() : "f"}>
      <div className="sm:col-span-2"><FormMessage state={state} /></div>
      {s && <input type="hidden" name="sectionId" value={s.id} />}
      <Field label={t("pe.sectionTitle")} name="title" state={state?.ok ? undefined : state} defaultValue={s?.title} required />
      <Field label={t("pe.sectionTitleAr")} name="titleAr" state={state?.ok ? undefined : state} defaultValue={s?.titleAr} dir="rtl" lang="ar" />
      <Field label={t("pe.sectionBody")} name="body" as="textarea" rows={4} state={state?.ok ? undefined : state} defaultValue={s?.body} required dir="auto" />
      <Field label={t("pe.sectionBodyAr")} name="bodyAr" as="textarea" rows={4} state={state?.ok ? undefined : state} defaultValue={s?.bodyAr} dir="rtl" lang="ar" />
      <div className="sm:col-span-2"><SubmitButton className="btn-dark btn-sm">{s ? t("pe.saveSection") : t("pe.addSection")}</SubmitButton></div>
    </form>
  );
}

export function SectionsManager({ sections }: { sections: Section[] }) {
  const { t, L } = useI18n();
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      {sections.length === 0 && <p className="text-sm text-ink-500">{t("pe.noSections")}</p>}
      {sections.map((s, k) => (
        <div key={s.id} className="card p-4">
          {editing === s.id ? (
            <SectionForm s={s} onDone={() => setEditing(null)} />
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{L(s, "title")}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-600" dir="auto">{L(s, "body")}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <form action={moveSectionAction}><input type="hidden" name="sectionId" value={s.id} /><input type="hidden" name="dir" value="up" /><button type="submit" disabled={k === 0} className="btn-ghost btn-sm" aria-label={t("pe.moveUp")}><Icon name="up" size={16} /></button></form>
                <form action={moveSectionAction}><input type="hidden" name="sectionId" value={s.id} /><input type="hidden" name="dir" value="down" /><button type="submit" disabled={k === sections.length - 1} className="btn-ghost btn-sm" aria-label={t("pe.moveDown")}><Icon name="down" size={16} /></button></form>
                <button type="button" className="btn-outline btn-sm" onClick={() => setEditing(s.id)}>{t("c.edit")}</button>
                <form action={deleteSectionAction}><input type="hidden" name="sectionId" value={s.id} /><ConfirmButton message={t("pe.deleteSection")}>{t("c.delete")}</ConfirmButton></form>
              </div>
            </div>
          )}
        </div>
      ))}
      <details className="card p-4">
        <summary className="cursor-pointer text-sm font-semibold"><Icon name="plus" size={14} className="me-1 inline" />{t("pe.addSection")}</summary>
        <div className="mt-4"><SectionForm /></div>
      </details>
    </div>
  );
}
