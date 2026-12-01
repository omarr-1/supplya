import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { parseSpecs } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/ui";
import { ListingForm } from "../../listing-form";

export const metadata = { title: "Edit listing" };

export default async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supplier } = await requireSupplier();
  const l = await db.listing.findFirst({ where: { id, supplierId: supplier.id }, include: { images: { orderBy: { sortOrder: "asc" } }, category: true } });
  if (!l) notFound();
  const categories = await activeCategories();
  const options = categories.map((c) => ({ value: c.id, label: c.name }));
  if (!options.some((o) => o.value === l.categoryId)) options.push({ value: l.categoryId, label: `${l.category.name} (inactive)` });
  return (
    <>
      <PageHeader eyebrow="Listings" title="Edit listing" description={<>Current status: <StatusBadge status={l.status} />{l.moderationNote ? ` — ${l.moderationNote}` : ""}</>} />
      <ListingForm
        categories={options}
        d={{
          id: l.id, title: l.title, type: l.type, categoryId: l.categoryId, description: l.description, capabilities: l.capabilities, specs: parseSpecs(l.specs),
          priceOnRequest: l.priceOnRequest, priceMin: l.priceMin?.toString() ?? "", priceMax: l.priceMax?.toString() ?? "", priceUnit: l.priceUnit ?? "",
          moq: l.moq?.toString() ?? "", moqUnit: l.moqUnit ?? "", leadTimeDays: l.leadTimeDays?.toString() ?? "", status: l.status,
          images: l.images.map((i) => ({ id: i.id, url: i.url })),
        }}
      />
    </>
  );
}
