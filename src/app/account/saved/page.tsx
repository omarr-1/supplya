import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/ui";
import { SupplierCard } from "@/components/cards";
import { publicSupplierWhere, supplierCardSelect, toCard } from "@/lib/queries";
import { toggleFavoriteAction } from "@/app/actions/buyer";
import { SubmitButton } from "@/components/form";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("acc.savedTitle") };
}

export default async function SavedSuppliers() {
  const user = await requireRole("BUYER", "/account/saved");
  const { t } = await getI18n();
  const favs = await db.favorite.findMany({
    where: { userId: user.id, supplier: publicSupplierWhere },
    orderBy: { createdAt: "desc" },
    include: { supplier: { select: supplierCardSelect } },
  });
  return (
    <>
      <PageHeader eyebrow={t("c.saved")} title={t("acc.savedTitle")} description={t("acc.savedLede")} />
      {favs.length === 0 ? (
        <EmptyState title={t("acc.noSavedT")} body={t("acc.noSavedB")} action={<Link href="/suppliers" className="btn-dark btn-sm">{t("acc.browse")}</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favs.map((fv) => (
            <div key={fv.id} className="flex flex-col gap-2">
              <SupplierCard s={toCard(fv.supplier)} />
              <form action={toggleFavoriteAction} className="self-end">
                <input type="hidden" name="supplierId" value={fv.supplier.id} />
                <input type="hidden" name="back" value="/account/saved" />
                <SubmitButton className="btn-ghost btn-sm" pendingText={t("c.removing")}>{t("c.remove")}</SubmitButton>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
