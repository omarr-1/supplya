import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { EmptyState, PageHeader } from "@/components/ui";
import { getI18n } from "@/i18n/server";
import { ListingForm } from "../listing-form";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("lf.newTitle") };
}

export default async function NewListing() {
  const { supplier } = await requireSupplier();
  const i = await getI18n();
  const { t, L } = i;
  const ent = entitlementsFromSub(supplier.subscription);
  const count = await db.listing.count({ where: { supplierId: supplier.id } });
  if (ent.maxListings >= 0 && count >= ent.maxListings) {
    return (
      <>
        <PageHeader eyebrow={t("sd.listings")} title={t("lf.newTitle")} />
        <EmptyState title={t("lf.limitT", { n: ent.maxListings, plan: i.locale === "ar" ? ent.planNameAr : ent.planName })} body={t("lf.limitB")} action={<Link href="/supplier/subscription" className="btn-dark btn-sm">{t("lf.seePlans")}</Link>} />
      </>
    );
  }
  const categories = await activeCategories();
  return (
    <>
      <PageHeader eyebrow={t("sd.listings")} title={t("lf.newTitle")} description={t("lf.newLede")} />
      <ListingForm
        categories={categories.map((c) => ({ value: c.id, label: L(c, "name") }))}
        d={{ title: "", titleAr: "", type: "PRODUCT", categoryId: supplier.industryId, description: "", descriptionAr: "", capabilities: "", specs: [], priceOnRequest: true, priceMin: "", priceMax: "", priceUnit: "", moq: "", moqUnit: supplier.moqUnit ?? "", leadTimeDays: "", images: [] }}
      />
    </>
  );
}
