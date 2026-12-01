import { db } from "@/lib/db";
import { Notice, PageHeader } from "@/components/ui";
import { ConfirmButton, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icons";
import { deleteCategoryAction, toggleCategoryAction } from "@/app/actions/admin";
import { CategoryForm } from "./category-form";

export const metadata = { title: "Categories — Admin" };

export default async function AdminCategories({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string }> }) {
  const { error, edit } = await searchParams;
  const cats = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { suppliers: true, listings: true, rfqs: true } } } });
  const editing = edit ? cats.find((c) => c.id === edit) : undefined;
  return (
    <>
      <PageHeader eyebrow="Admin" title="Categories" description="Industries shown across Supplya. Deactivated categories are hidden from browsing and new listings; categories in use cannot be deleted." />
      {error === "inuse" && <div className="mb-4"><Notice tone="error">That category is used by suppliers, listings or RFQs. Deactivate it instead.</Notice></div>}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>#</th><th>Category</th><th>Usage</th><th>Status</th><th /></tr></thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.id} className={c.active ? "" : "opacity-60"}>
                  <td className="font-mono text-xs">{c.sortOrder}</td>
                  <td className="flex items-start gap-2"><Icon name={c.icon} size={18} className="mt-0.5 text-ink-400" /><div><p className="font-medium">{c.name}</p><p className="font-mono text-[11px] text-ink-500">/{c.slug}</p></div></td>
                  <td className="whitespace-nowrap font-mono text-xs">{c._count.suppliers} sup · {c._count.listings} lst</td>
                  <td>{c.active ? <span className="tag bg-ok-100 text-ok">active</span> : <span className="tag bg-ink-100 text-ink-600">inactive</span>}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <a href={`/admin/categories?edit=${c.id}`} className="btn-outline btn-sm">Edit</a>
                      <form action={toggleCategoryAction}><input type="hidden" name="categoryId" value={c.id} /><SubmitButton className="btn-ghost btn-sm">{c.active ? "Deactivate" : "Activate"}</SubmitButton></form>
                      {c._count.suppliers + c._count.listings + c._count.rfqs === 0 && (
                        <form action={deleteCategoryAction}><input type="hidden" name="categoryId" value={c.id} /><ConfirmButton message={`Delete “${c.name}”?`}>Delete</ConfirmButton></form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card h-fit p-5">
          <h2 className="font-semibold">{editing ? `Edit “${editing.name}”` : "New category"}</h2>
          <div className="mt-4">
            <CategoryForm key={editing?.id ?? "new"} d={editing ? { id: editing.id, name: editing.name, description: editing.description ?? "", icon: editing.icon, sortOrder: String(editing.sortOrder) } : { name: "", description: "", icon: "factory", sortOrder: String(cats.length) }} />
          </div>
        </div>
      </div>
    </>
  );
}
