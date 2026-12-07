import { db } from "@/lib/db";
import { Notice, PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { deleteCategoryAction, toggleCategoryAction } from "@/app/actions/admin";
import { getI18n } from "@/i18n/server";
import { CategoryForm } from "./category-form";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.categories") };
}

export default async function AdminCategories({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string }> }) {
  const { error, edit } = await searchParams;
  const { t, L } = await getI18n();
  const cats = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { suppliers: true, listings: true, rfqs: true } } } });
  const editing = edit ? cats.find((c) => c.id === edit) : undefined;
  return (
    <>
      <PageHeader eyebrow={t("ad.title")} title={t("ad.categories")} description={t("ad.catLede")} />
      {error === "inuse" && <div className="mb-4"><Notice tone="error">{t("ad.catInUse")}</Notice></div>}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.num")}</th><th>{t("th.category")}</th><th>{t("th.usage")}</th><th>{t("th.status")}</th><th /></tr></thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.id} className={c.active ? "" : "opacity-60"}>
                  <td className="font-mono text-xs">{c.sortOrder}</td>
                  <td><div className="flex items-start gap-2"><Icon name={c.icon} size={18} className="mt-0.5 text-ink-400" /><div><p className="font-medium">{L(c, "name")}</p><p className="font-mono text-[11px] text-ink-500" dir="ltr">/{c.slug}</p></div></div></td>
                  <td className="whitespace-nowrap font-mono text-xs">{t("ad.catUsage", { n: c._count.suppliers, m: c._count.listings })}</td>
                  <td>{c.active ? <span className="tag bg-ok-100 text-ok">{t("ad.active")}</span> : <span className="tag bg-ink-100 text-ink-600">{t("ad.inactive")}</span>}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <a href={`/admin/categories?edit=${c.id}`} className="btn-outline btn-sm">{t("c.edit")}</a>
                      <form action={toggleCategoryAction}><input type="hidden" name="categoryId" value={c.id} /><SubmitButton className="btn-ghost btn-sm">{c.active ? t("ad.deactivate") : t("ad.activate")}</SubmitButton></form>
                      {c._count.suppliers + c._count.listings + c._count.rfqs === 0 && (
                        <form action={deleteCategoryAction}><input type="hidden" name="categoryId" value={c.id} /><ConfirmButton message={t("ad.catDeleteConfirm", { n: c.name })}>{t("c.delete")}</ConfirmButton></form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card h-fit p-5">
          <h2 className="font-semibold">{editing ? t("ad.catEdit", { n: L(editing, "name") }) : t("ad.catNew")}</h2>
          <div className="mt-4">
            <CategoryForm
              key={editing?.id ?? "new"}
              d={editing ? { id: editing.id, name: editing.name, nameAr: editing.nameAr ?? "", description: editing.description ?? "", descriptionAr: editing.descriptionAr ?? "", icon: editing.icon, sortOrder: String(editing.sortOrder) } : { name: "", nameAr: "", description: "", descriptionAr: "", icon: "factory", sortOrder: String(cats.length) }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
