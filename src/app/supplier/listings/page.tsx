import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { EmptyState, Notice, PageHeader, ProductImage, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { arrangeListingAction, deleteListingAction } from "@/app/actions/supplier";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.listings") };
}

export default async function SupplierListings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const { supplier } = await requireSupplier();
  const i = await getI18n();
  const { t, f, L } = i;
  const ent = entitlementsFromSub(supplier.subscription);
  const listings = await db.listing.findMany({
    where: { supplierId: supplier.id },
    orderBy: [{ pinned: "desc" }, { profileOrder: "asc" }, { createdAt: "asc" }],
    include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, category: true },
  });
  const atLimit = ent.maxListings >= 0 && listings.length >= ent.maxListings;
  const planName = i.locale === "ar" ? ent.planNameAr : ent.planName;
  const arrange = (id: string, op: string, label: string, icon: string, disabled = false) => (
    <form action={arrangeListingAction}>
      <input type="hidden" name="listingId" value={id} />
      <input type="hidden" name="op" value={op} />
      <button type="submit" className="btn-ghost btn-sm px-2" aria-label={label} title={label} disabled={disabled}><Icon name={icon} size={16} /></button>
    </form>
  );
  return (
    <>
      <PageHeader
        eyebrow={t("sd.listings")}
        title={t("sl.title")}
        description={t("sl.lede", { n: listings.length, m: ent.maxListings < 0 ? t("sl.unlimited") : ent.maxListings, plan: planName })}
        actions={atLimit ? <Link href="/supplier/subscription" className="btn-dark">{t("sl.upgrade")}</Link> : <Link href="/supplier/listings/new" className="btn-primary"><Icon name="plus" size={16} /> {t("sd.newListing")}</Link>}
      />
      {saved === "pending" && <div className="mb-6"><Notice tone="ok">{t("sl.submitted")}</Notice></div>}
      {saved === "draft" && <div className="mb-6"><Notice>{t("sl.draftSaved")}</Notice></div>}
      {listings.length === 0 ? (
        <EmptyState title={t("sl.emptyT")} body={t("sl.emptyB")} action={<Link href="/supplier/listings/new" className="btn-primary btn-sm">{t("sl.addFirst")}</Link>} />
      ) : (
        <>
          <p className="mb-3 text-xs text-ink-500">{t("sl.orderHint")}</p>
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>{t("th.order")}</th><th className="w-16" /><th>{t("th.listing")}</th><th>{t("th.price")}</th><th>{t("th.status")}</th><th className="text-end">{t("th.views")}</th><th /></tr></thead>
              <tbody>
                {listings.map((l, k) => (
                  <tr key={l.id}>
                    <td>
                      <div className="flex items-center">
                        {arrange(l.id, "up", t("pe.moveUp"), "up", k === 0)}
                        {arrange(l.id, "down", t("pe.moveDown"), "down", k === listings.length - 1)}
                        {arrange(l.id, l.pinned ? "unpin" : "pin", l.pinned ? t("sl.unpin") : t("sl.pin"), "pin2")}
                      </div>
                    </td>
                    <td><div className="h-12 w-16 overflow-hidden rounded-[3px] border border-ink-200"><ProductImage url={l.images[0]?.url} icon={l.category.icon} alt="" /></div></td>
                    <td>
                      <p className="font-medium">{L(l, "title")} {l.pinned && <span className="tag ms-1 bg-ink-900 text-white">{t("sp.pinned")}</span>}</p>
                      <p className="text-xs text-ink-500">{L(l.category, "name")} · {l.type === "SERVICE" ? t("sl.service") : t("sl.product")}</p>
                      {l.status === "REJECTED" && l.moderationNote && <p className="mt-1 text-xs text-red-700">{t("sl.note", { n: l.moderationNote })}</p>}
                    </td>
                    <td className="whitespace-nowrap font-mono text-xs">{f.price(l)}</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td className="text-end font-mono">{f.num(l.views)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {l.status === "APPROVED" && supplier.status === "APPROVED" && <Link href={`/products/${l.slug}`} className="btn-ghost btn-sm">{t("c.view")}</Link>}
                        <Link href={`/supplier/listings/${l.id}/edit`} className="btn-outline btn-sm">{t("c.edit")}</Link>
                        <form action={deleteListingAction}>
                          <input type="hidden" name="listingId" value={l.id} />
                          <ConfirmButton message={t("sl.deleteConfirm", { n: l.title })}>{t("c.delete")}</ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
