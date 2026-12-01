import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { activeCategories } from "@/lib/queries";
import { isPaidActive } from "@/lib/subscriptions";
import { formatDate } from "@/lib/format";
import { Notice, PageHeader, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { ProfileForm } from "@/app/supplier/profile/profile-form";
import { adminUpdateSupplierAction, setFeaturedAction, setSupplierStatusAction, toggleVerifiedAction } from "@/app/actions/admin";

export const metadata = { title: "Supplier — Admin" };

export default async function AdminSupplierDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error } = await searchParams;
  const s = await db.supplier.findUnique({
    where: { id },
    include: { owner: true, industry: true, subscription: { include: { plan: true } }, listings: { orderBy: { createdAt: "desc" } } },
  });
  if (!s) notFound();
  const categories = await activeCategories();
  const catOptions = categories.map((c) => ({ value: c.id, label: c.name }));
  if (!catOptions.some((c) => c.value === s.industryId)) catOptions.push({ value: s.industryId, label: `${s.industry.name} (inactive)` });
  const featuredEligible = !!s.subscription && s.subscription.plan.featuredEligible && (isPaidActive(s.subscription));
  const here = `/admin/suppliers/${s.id}`;

  return (
    <>
      <PageHeader
        eyebrow="Supplier"
        title={s.name}
        description={<>Owner {s.owner.name} ({s.owner.email}) · joined {formatDate(s.createdAt)} · <StatusBadge status={s.status} /></>}
        actions={s.status === "APPROVED" ? <Link href={`/suppliers/${s.slug}`} className="btn-outline">View public profile</Link> : undefined}
      />
      {error === "featured" && <div className="mb-4"><Notice tone="error">Featured placement requires an active Premium subscription. Change the plan under Subscriptions first.</Notice></div>}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="eyebrow">Review status</h2>
          <p className="mt-2 text-sm">Current: <StatusBadge status={s.status} /></p>
          {s.statusNote && <p className="mt-1 text-xs text-ink-500">Note: {s.statusNote}</p>}
          <form action={setSupplierStatusAction} className="mt-4 space-y-2">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            <label className="label" htmlFor="note">Note to supplier (for reject / suspend)</label>
            <input id="note" name="note" className="input" maxLength={300} placeholder="e.g. Commercial registration missing" />
            <div className="flex flex-wrap gap-2 pt-1">
              {s.status !== "APPROVED" && <SubmitButton className="btn-primary btn-sm" name="status" value="APPROVED">Approve</SubmitButton>}
              {s.status !== "REJECTED" && s.status !== "SUSPENDED" && <SubmitButton className="btn-outline btn-sm" name="status" value="REJECTED">Reject</SubmitButton>}
              {s.status !== "SUSPENDED" && <SubmitButton className="btn-danger btn-sm" name="status" value="SUSPENDED">Suspend</SubmitButton>}
            </div>
          </form>
        </section>

        <section className="card p-5">
          <h2 className="eyebrow">Verification</h2>
          <p className="mt-2 text-sm">{s.verified ? `Verified on ${formatDate(s.verifiedAt)}` : "Not verified"}</p>
          <p className="mt-1 text-xs text-ink-500">Grant after checking commercial registration and the facility.</p>
          <form action={toggleVerifiedAction} className="mt-4">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            <SubmitButton className={s.verified ? "btn-outline btn-sm" : "btn-dark btn-sm"}>{s.verified ? "Remove verification" : "Mark as verified"}</SubmitButton>
          </form>
        </section>

        <section className="card p-5">
          <h2 className="eyebrow">Featured placement</h2>
          <p className="mt-2 text-sm">
            {s.featured && s.featuredUntil && s.featuredUntil > new Date() ? `Featured until ${formatDate(s.featuredUntil)}` : "Not featured"} · Plan: {s.subscription?.plan.name ?? "—"}
          </p>
          <form action={setFeaturedAction} className="mt-4 flex flex-wrap items-end gap-2">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            {featuredEligible ? (
              <>
                <select name="days" className="input w-auto" defaultValue="30" aria-label="Featured duration">
                  <option value="30">30 days</option><option value="90">90 days</option><option value="365">1 year</option>
                </select>
                <SubmitButton className="btn-dark btn-sm">Feature</SubmitButton>
              </>
            ) : (
              <p className="text-xs text-ink-500">Requires an active Premium plan.</p>
            )}
            {s.featured && <SubmitButton className="btn-outline btn-sm" name="days" value="0">Remove</SubmitButton>}
          </form>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-semibold">Listings ({s.listings.length})</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Title</th><th>Status</th><th>Updated</th></tr></thead>
            <tbody>
              {s.listings.map((l) => (
                <tr key={l.id}><td>{l.title}</td><td><StatusBadge status={l.status} /></td><td className="text-ink-500">{formatDate(l.updatedAt)}</td></tr>
              ))}
              {s.listings.length === 0 && <tr><td colSpan={3} className="text-ink-500">No listings.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 font-semibold">Edit profile</h2>
        <ProfileForm
          action={adminUpdateSupplierAction}
          supplierId={s.id}
          categories={catOptions}
          s={{
            name: s.name, tagline: s.tagline ?? "", description: s.description, industryId: s.industryId, supplierType: s.supplierType, governorate: s.governorate,
            city: s.city ?? "", address: s.address ?? "", yearEstablished: s.yearEstablished?.toString() ?? "", employees: s.employees ?? "", capabilities: s.capabilities,
            productsSummary: s.productsSummary, certifications: s.certifications, exportMarkets: s.exportMarkets, moq: s.moq?.toString() ?? "", moqUnit: s.moqUnit ?? "",
            phone: s.phone ?? "", email: s.email ?? "", website: s.website ?? "", whatsapp: s.whatsapp ?? "", logoUrl: s.logoUrl ?? "", coverUrl: s.coverUrl ?? "",
          }}
        />
      </section>
    </>
  );
}
