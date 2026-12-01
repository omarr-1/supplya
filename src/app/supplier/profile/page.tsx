import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { Notice, PageHeader } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { ProfileForm } from "./profile-form";
import { GalleryManager } from "./gallery-manager";
import Link from "next/link";

export const metadata = { title: "Company profile" };

export default async function SupplierProfileEdit({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { supplier } = await requireSupplier();
  const [categories, images] = await Promise.all([activeCategories(), db.supplierImage.findMany({ where: { supplierId: supplier.id }, orderBy: { sortOrder: "asc" } })]);
  const ent = entitlementsFromSub(supplier.subscription);
  // Include the supplier's current category even if an admin has since deactivated it.
  const catOptions = categories.map((c) => ({ value: c.id, label: c.name }));
  if (!catOptions.some((c) => c.value === supplier.industryId)) catOptions.push({ value: supplier.industryId, label: `${supplier.industry.name} (inactive)` });

  return (
    <>
      <PageHeader eyebrow="Company profile" title="Edit your profile" description="This is what buyers see. Complete profiles get more inquiries." actions={supplier.status === "APPROVED" ? <Link href={`/suppliers/${supplier.slug}`} className="btn-outline">View public profile</Link> : undefined} />
      {welcome && <div className="mb-4"><Notice tone="ok">Welcome to Supplya! Complete your profile below, then add your first listing.</Notice></div>}
      <div className="mb-6"><SupplierStatusNotice status={supplier.status} note={supplier.statusNote} slug={supplier.slug} /></div>
      <ProfileForm
        categories={catOptions}
        s={{
          name: supplier.name, tagline: supplier.tagline ?? "", description: supplier.description, industryId: supplier.industryId, supplierType: supplier.supplierType,
          governorate: supplier.governorate, city: supplier.city ?? "", address: supplier.address ?? "", yearEstablished: supplier.yearEstablished?.toString() ?? "",
          employees: supplier.employees ?? "", capabilities: supplier.capabilities, productsSummary: supplier.productsSummary, certifications: supplier.certifications,
          exportMarkets: supplier.exportMarkets, moq: supplier.moq?.toString() ?? "", moqUnit: supplier.moqUnit ?? "", phone: supplier.phone ?? "", email: supplier.email ?? "",
          website: supplier.website ?? "", whatsapp: supplier.whatsapp ?? "", logoUrl: supplier.logoUrl ?? "", coverUrl: supplier.coverUrl ?? "",
        }}
      />
      <section className="mt-10">
        <h2 className="font-semibold">Facility gallery</h2>
        <p className="mt-1 text-sm text-ink-500">Photos of your factory floor, machines and warehouse. Shown on your public profile.</p>
        <div className="mt-4">
          {ent.gallery ? (
            <GalleryManager images={images.map((i) => ({ id: i.id, url: i.url, caption: i.caption }))} />
          ) : (
            <div className="hatch rounded-md border border-dashed border-ink-300 p-6 text-sm">
              The facility gallery is included in Growth and Premium. <Link href="/supplier/subscription" className="link">Compare plans</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
