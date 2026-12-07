"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveCategoryAction } from "@/app/actions/admin";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { useI18n } from "@/i18n/client";

const ICONS = ["factory", "shirt", "cup", "flask", "cube", "beam", "brick", "chair", "box", "bolt", "gear", "cross", "sheet", "tractor", "cog", "ore", "layers", "tag"];

type D = { id?: string; name: string; nameAr: string; description: string; descriptionAr: string; icon: string; sortOrder: string };

export function CategoryForm({ d }: { d: D }) {
  const [state, action] = useActionState(saveCategoryAction, undefined);
  const { t } = useI18n();
  const reset = state?.ok && !d.id;
  const st = reset ? undefined : state;
  return (
    <form action={action} className="space-y-3" noValidate key={reset ? Date.now() : "f"}>
      <FormMessage state={state} />
      {d.id && <input type="hidden" name="categoryId" value={d.id} />}
      <Field label={t("ad.catName")} name="name" state={st} defaultValue={reset ? "" : d.name} required />
      <Field label={t("ad.catNameAr")} name="nameAr" state={st} defaultValue={reset ? "" : d.nameAr} dir="rtl" lang="ar" />
      <Field label={t("ad.catDesc")} name="description" as="textarea" rows={3} state={st} defaultValue={reset ? "" : d.description} />
      <Field label={t("ad.catDescAr")} name="descriptionAr" as="textarea" rows={3} state={st} defaultValue={reset ? "" : d.descriptionAr} dir="rtl" lang="ar" />
      <Field label={t("ad.catIcon")} name="icon" as="select" options={ICONS.map((ic) => ({ value: ic, label: ic }))} state={st} defaultValue={d.icon} />
      <Field label={t("ad.catSort")} name="sortOrder" type="number" min={0} state={st} defaultValue={d.sortOrder} />
      <div className="flex gap-2">
        <SubmitButton>{d.id ? t("c.saveChanges") : t("ad.catAdd")}</SubmitButton>
        {d.id && <Link href="/admin/categories" className="btn-ghost">{t("c.cancel")}</Link>}
      </div>
    </form>
  );
}
