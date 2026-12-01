import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { activeCategories, publicSupplierWhere } from "@/lib/queries";
import { Notice, SupplierLogo } from "@/components/ui";
import { RfqForm } from "./rfq-form";

export const metadata: Metadata = { title: "Post a request for quotation", description: "Describe what you need and receive quotes from Egyptian manufacturers.", robots: { index: false } };

export default async function NewRfqPage({ searchParams }: { searchParams: Promise<{ supplier?: string; listing?: string; category?: string }> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const next = `/rfq/new${sp.supplier || sp.listing || sp.category ? `?${new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][])}` : ""}`;
  const [categories, supplier, listing] = await Promise.all([
    activeCategories(),
    sp.supplier ? db.supplier.findFirst({ where: { slug: sp.supplier, ...publicSupplierWhere }, select: { id: true, name: true, slug: true, logoUrl: true, industryId: true, governorate: true } }) : null,
    sp.listing ? db.listing.findFirst({ where: { slug: sp.listing, status: "APPROVED" }, select: { id: true, title: true, categoryId: true, moqUnit: true } }) : null,
  ]);
  const defaultCategory = listing?.categoryId ?? supplier?.industryId ?? categories.find((c) => c.slug === sp.category)?.id;

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Request for quotation</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tell suppliers what you need</h1>
        <p className="mt-2 text-ink-600">The more detail you give, the more accurate the quotes. Suppliers contact you directly; Supplya never charges buyers.</p>

        {supplier && (
          <div className="card mt-6 flex items-center gap-4 p-4">
            <SupplierLogo name={supplier.name} url={supplier.logoUrl} size={44} />
            <div className="text-sm">
              <p className="text-ink-500">Sending to</p>
              <p className="font-semibold">{supplier.name}{listing ? ` — ${listing.title}` : ""}</p>
            </div>
          </div>
        )}

        <div className="mt-8">
          {!user ? (
            <Notice>
              <p className="font-medium">Sign in to post an RFQ</p>
              <p className="mt-1">RFQs are tied to a buyer account so you can track quotes and reply to suppliers.</p>
              <div className="mt-3 flex gap-2">
                <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn-dark btn-sm">Sign in</Link>
                <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn-outline btn-sm">Create a free buyer account</Link>
              </div>
            </Notice>
          ) : user.role !== "BUYER" ? (
            <Notice tone="warn">RFQs are posted from buyer accounts. You are signed in as a {user.role.toLowerCase()}.</Notice>
          ) : (
            <RfqForm
              categories={categories.map((c) => ({ value: c.id, label: c.name }))}
              defaults={{
                title: listing?.title ?? "", categoryId: defaultCategory ?? "", unit: listing?.moqUnit ?? "pieces",
                contactName: user.name, contactEmail: user.email, contactPhone: user.phone ?? "", contactCompany: user.company ?? "",
              }}
              targetSupplierId={supplier?.id}
              listingId={listing?.id}
            />
          )}
        </div>
      </div>
    </div>
  );
}
