"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveCategoryAction } from "@/app/actions/admin";
import { Field, FormMessage, SubmitButton } from "@/components/form";

const ICONS = ["factory", "shirt", "cup", "flask", "cube", "beam", "brick", "chair", "box", "bolt", "gear", "cross", "sheet", "tractor", "cog", "ore", "layers", "tag"];

export function CategoryForm({ d }: { d: { id?: string; name: string; description: string; icon: string; sortOrder: string } }) {
  const [state, action] = useActionState(saveCategoryAction, undefined);
  return (
    <form action={action} className="space-y-3" noValidate>
      <FormMessage state={state} />
      {d.id && <input type="hidden" name="categoryId" value={d.id} />}
      <Field label="Name" name="name" state={state?.ok && !d.id ? undefined : state} defaultValue={state?.ok && !d.id ? "" : d.name} required />
      <Field label="Description" name="description" as="textarea" rows={3} state={state?.ok && !d.id ? undefined : state} defaultValue={state?.ok && !d.id ? "" : d.description} />
      <Field label="Icon" name="icon" as="select" options={ICONS.map((i) => ({ value: i, label: i }))} state={state} defaultValue={d.icon} />
      <Field label="Sort order" name="sortOrder" type="number" min={0} state={state} defaultValue={d.sortOrder} />
      <div className="flex gap-2">
        <SubmitButton>{d.id ? "Save changes" : "Add category"}</SubmitButton>
        {d.id && <Link href="/admin/categories" className="btn-ghost">Cancel</Link>}
      </div>
    </form>
  );
}
