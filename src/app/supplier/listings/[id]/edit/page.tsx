import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { parseSpecs } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/ui";
import { getI18n } from "@/i18n/server";
import { ListingForm } from "../../listing-form";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("lf.editTitle") };
}

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supplier } = await requireSupplier();
  const { t, L } = await getI18n();
  const l = await db.listing.findFirst({ where: { id, supplierId: supplier.id }, include: { images: { orderBy: { sortOrder: "asc" } }, category: true } });
  if (!l) notFound();
  const categories = await activeCategories();
  const options = categories.map((c) => ({ value: c.id, label: L(c, "name") }));
  if (!options.some((o) => o.value === l.categoryId)) options.push({ value: l.categoryId, label: L(l.category, "name") });
  return (
    <>
      <PageHeader eyebrow={t("sd.listings")} title={t("lf.editTitle")} description={<span className="flex flex-wrap items-center gap-2">{t("lf.currentStatus")} <StatusBadge status={l.status} />{l.moderationNote ? ` — ${l.moderationNote}` : ""}</span>} />
      <ListingForm
        categories={options}
        d={{
          id: l.id, title: l.title, titleAr: l.titleAr ?? "", type: l.type, categoryId: l.categoryId, description: l.description, descriptionAr: l.descriptionAr ?? "",
          capabilities: l.capabilities, specs: parseSpecs(l.specs), priceOnRequest: l.priceOnRequest, priceMin: l.priceMin?.toString() ?? "", priceMax: l.priceMax?.toString() ?? "",
          priceUnit: l.priceUnit ?? "", moq: l.moq?.toString() ?? "", moqUnit: l.moqUnit ?? "", leadTimeDays: l.leadTimeDays?.toString() ?? "", status: l.status,
          images: l.images.map((im) => ({ id: im.id, url: im.url })),
        }}
      />
    </>
  );
}
