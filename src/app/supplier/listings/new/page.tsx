import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { EmptyState, PageHeader } from "@/components/ui";
import { ListingForm } from "../listing-form";

export const metadata = { title: "New listing" };

export default async function NewListing() {
  const { supplier } = await requireSupplier();
  const ent = entitlementsFromSub(supplier.subscription);
  const count = await db.listing.count({ where: { supplierId: supplier.id } });
  if (ent.maxListings >= 0 && count >= ent.maxListings) {
    return (
      <>
        <PageHeader eyebrow="Listings" title="New listing" />
        <EmptyState title={`You've used all ${ent.maxListings} listings on the ${ent.planName} plan`} body="Upgrade to add more products, or remove a listing you no longer need." action={<Link href="/supplier/subscription" className="btn-dark btn-sm">See plans</Link>} />
      </>
    );
  }
  const categories = await activeCategories();
  return (
    <>
      <PageHeader eyebrow="Listings" title="New listing" description="Describe one product or one manufacturing service. Clear specs and real photos get more inquiries." />
      <ListingForm
        categories={categories.map((c) => ({ value: c.id, label: c.name }))}
        d={{ title: "", type: "PRODUCT", categoryId: supplier.industryId, description: "", capabilities: "", specs: [], priceOnRequest: true, priceMin: "", priceMax: "", priceUnit: "", moq: "", moqUnit: supplier.moqUnit ?? "", leadTimeDays: "", images: [] }}
      />
    </>
  );
}
