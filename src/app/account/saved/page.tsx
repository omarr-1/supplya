import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/ui";
import { SupplierCard } from "@/components/cards";
import { publicSupplierWhere, supplierCardSelect, toCard } from "@/lib/queries";
import { toggleFavoriteAction } from "@/app/actions/buyer";
import { SubmitButton } from "@/components/form";

export const metadata = { title: "Saved suppliers" };

export default async function SavedSuppliers() {
  const user = await requireRole("BUYER", "/account/saved");
  const favs = await db.favorite.findMany({
    where: { userId: user.id, supplier: publicSupplierWhere },
    orderBy: { createdAt: "desc" },
    include: { supplier: { select: supplierCardSelect } },
  });
  return (
    <>
      <PageHeader eyebrow="Saved" title="Saved suppliers" description="Your shortlist of manufacturers." />
      {favs.length === 0 ? (
        <EmptyState title="No saved suppliers" body="Tap “Save” on a supplier profile to shortlist it here." action={<Link href="/suppliers" className="btn-dark btn-sm">Browse suppliers</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favs.map((f) => (
            <div key={f.id} className="flex flex-col gap-2">
              <SupplierCard s={toCard(f.supplier)} />
              <form action={toggleFavoriteAction} className="self-end">
                <input type="hidden" name="supplierId" value={f.supplier.id} />
                <input type="hidden" name="back" value="/account/saved" />
                <SubmitButton className="btn-ghost btn-sm" pendingText="Removing…">Remove</SubmitButton>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
