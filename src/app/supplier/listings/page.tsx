import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import { EmptyState, Notice, PageHeader, ProductImage, StatusBadge } from "@/components/ui";
import { ConfirmButton } from "@/components/form";
import { deleteListingAction } from "@/app/actions/supplier";
import { Icon } from "@/components/icons";

export const metadata = { title: "Listings" };

export default async function SupplierListings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const { supplier } = await requireSupplier();
  const ent = entitlementsFromSub(supplier.subscription);
  const listings = await db.listing.findMany({
    where: { supplierId: supplier.id },
    orderBy: { updatedAt: "desc" },
    include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, category: true },
  });
  const atLimit = ent.maxListings >= 0 && listings.length >= ent.maxListings;
  return (
    <>
      <PageHeader
        eyebrow="Listings"
        title="Products & services"
        description={`${listings.length} of ${ent.maxListings < 0 ? "unlimited" : ent.maxListings} listings used on the ${ent.planName} plan. New and edited listings are reviewed before they go live.`}
        actions={atLimit ? <Link href="/supplier/subscription" className="btn-dark">Upgrade for more listings</Link> : <Link href="/supplier/listings/new" className="btn-primary"><Icon name="plus" size={16} /> New listing</Link>}
      />
      {saved === "pending" && <div className="mb-6"><Notice tone="ok">Listing submitted for review. It will go live once a Supplya moderator approves it.</Notice></div>}
      {saved === "draft" && <div className="mb-6"><Notice>Draft saved. Submit it for review when you&apos;re ready.</Notice></div>}
      {listings.length === 0 ? (
        <EmptyState title="No listings yet" body="Add your products or custom manufacturing services so buyers can find them." action={<Link href="/supplier/listings/new" className="btn-primary btn-sm">Add your first listing</Link>} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th className="w-16" /><th>Listing</th><th>Price</th><th>Status</th><th className="text-right">Views</th><th>Updated</th><th /></tr></thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id}>
                  <td><div className="h-12 w-16 overflow-hidden rounded-[3px] border border-ink-200"><ProductImage url={l.images[0]?.url} icon={l.category.icon} alt="" /></div></td>
                  <td>
                    <p className="font-medium">{l.title}</p>
                    <p className="text-xs text-ink-500">{l.category.name} · {l.type === "SERVICE" ? "Service" : "Product"}</p>
                    {l.status === "REJECTED" && l.moderationNote && <p className="mt-1 text-xs text-red-700">Moderator note: {l.moderationNote}</p>}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{formatPrice(l)}</td>
                  <td><StatusBadge status={l.status} /></td>
                  <td className="text-right font-mono">{formatNumber(l.views)}</td>
                  <td className="whitespace-nowrap text-ink-500">{formatDate(l.updatedAt)}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      {l.status === "APPROVED" && supplier.status === "APPROVED" && <Link href={`/products/${l.slug}`} className="btn-ghost btn-sm">View</Link>}
                      <Link href={`/supplier/listings/${l.id}/edit`} className="btn-outline btn-sm">Edit</Link>
                      <form action={deleteListingAction}>
                        <input type="hidden" name="listingId" value={l.id} />
                        <ConfirmButton message={`Delete “${l.title}”? This cannot be undone.`}>Delete</ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
