import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { activeCategories } from "@/lib/queries";
import { isPaidActive } from "@/lib/subscriptions";
import { parseHours } from "@/lib/supplier-profile";
import { profileDefaults } from "@/lib/profile-defaults";
import { Notice, PageHeader, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/form";
import { ProfileForm } from "@/app/supplier/profile/profile-form";
import { adminUpdateSupplierAction, setFeaturedAction, setSupplierStatusAction, toggleVerifiedAction } from "@/app/actions/admin";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.suppliers") };
}

export default async function AdminSupplierDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error } = await searchParams;
  const { t, f, L } = await getI18n();
  const s = await db.supplier.findUnique({
    where: { id },
    include: { owner: true, industry: true, subscription: { include: { plan: true } }, listings: { orderBy: { createdAt: "desc" } } },
  });
  if (!s) notFound();
  const categories = await activeCategories();
  const catOptions = categories.map((c) => ({ value: c.id, label: L(c, "name") }));
  if (!catOptions.some((c) => c.value === s.industryId)) catOptions.push({ value: s.industryId, label: L(s.industry, "name") });
  const featuredEligible = !!s.subscription && s.subscription.plan.featuredEligible && isPaidActive(s.subscription);
  const here = `/admin/suppliers/${s.id}`;

  return (
    <>
      <PageHeader
        eyebrow={t("th.supplier")}
        title={L(s, "name")}
        description={<span className="flex flex-wrap items-center gap-2">{t("ad.owner", { name: s.owner.name, n: s.owner.email, date: f.date(s.createdAt) })} <StatusBadge status={s.status} /></span>}
        actions={s.status === "APPROVED" ? <Link href={`/suppliers/${s.slug}`} className="btn-outline">{t("sd.viewPublic")}</Link> : undefined}
      />
      {error === "featured" && <div className="mb-4"><Notice tone="error">{t("ad.featuredErr")}</Notice></div>}

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="eyebrow">{t("ad.review")}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm">{t("ad.currentStatus")} <StatusBadge status={s.status} /></p>
          {s.statusNote && <p className="mt-1 text-xs text-ink-500">{t("ad.note", { n: s.statusNote })}</p>}
          <form action={setSupplierStatusAction} className="mt-4 space-y-2">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            <label className="label" htmlFor="note">{t("ad.noteLabel")}</label>
            <input id="note" name="note" className="input" maxLength={300} placeholder={t("ad.notePh")} />
            <div className="flex flex-wrap gap-2 pt-1">
              {s.status !== "APPROVED" && <SubmitButton className="btn-primary btn-sm" name="status" value="APPROVED">{t("ad.approve")}</SubmitButton>}
              {s.status !== "REJECTED" && s.status !== "SUSPENDED" && <SubmitButton className="btn-outline btn-sm" name="status" value="REJECTED">{t("ad.reject")}</SubmitButton>}
              {s.status !== "SUSPENDED" && <SubmitButton className="btn-danger btn-sm" name="status" value="SUSPENDED">{t("ad.suspend")}</SubmitButton>}
            </div>
          </form>
        </section>

        <section className="card p-5">
          <h2 className="eyebrow">{t("ad.verification")}</h2>
          <p className="mt-2 text-sm">{s.verified ? t("ad.verifiedOn", { date: f.date(s.verifiedAt) }) : t("ad.notVerified")}</p>
          <p className="mt-1 text-xs text-ink-500">{t("ad.verifyHint")}</p>
          <form action={toggleVerifiedAction} className="mt-4">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            <SubmitButton className={s.verified ? "btn-outline btn-sm" : "btn-dark btn-sm"}>{s.verified ? t("ad.unverify") : t("ad.verify")}</SubmitButton>
          </form>
        </section>

        <section className="card p-5">
          <h2 className="eyebrow">{t("ad.featured")}</h2>
          <p className="mt-2 text-sm">
            {s.featured && s.featuredUntil && s.featuredUntil > new Date() ? t("ad.featuredUntil", { date: f.date(s.featuredUntil) }) : t("ad.notFeatured")} · {t("ad.planIs", { n: s.subscription ? L(s.subscription.plan, "name") : "—" })}
          </p>
          <form action={setFeaturedAction} className="mt-4 flex flex-wrap items-end gap-2">
            <input type="hidden" name="supplierId" value={s.id} />
            <input type="hidden" name="back" value={here} />
            {featuredEligible ? (
              <>
                <select name="days" className="input w-auto" defaultValue="30" aria-label={t("ad.durationAria")}>
                  <option value="30">{t("ad.d30")}</option><option value="90">{t("ad.d90")}</option><option value="365">{t("ad.d365")}</option>
                </select>
                <SubmitButton className="btn-dark btn-sm">{t("ad.feature")}</SubmitButton>
              </>
            ) : (
              <p className="text-xs text-ink-500">{t("ad.needsPremium")}</p>
            )}
            {s.featured && <SubmitButton className="btn-outline btn-sm" name="days" value="0">{t("c.remove")}</SubmitButton>}
          </form>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-semibold">{t("ad.listingsN", { n: s.listings.length })}</h2>
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>{t("th.title")}</th><th>{t("th.status")}</th><th>{t("th.updated")}</th></tr></thead>
            <tbody>
              {s.listings.map((l) => (
                <tr key={l.id}><td>{L(l, "title")}</td><td><StatusBadge status={l.status} /></td><td className="text-ink-500">{f.date(l.updatedAt)}</td></tr>
              ))}
              {s.listings.length === 0 && <tr><td colSpan={3} className="text-ink-500">{t("ad.noListings")}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 font-semibold">{t("ad.editProfile")}</h2>
        <ProfileForm action={adminUpdateSupplierAction} supplierId={s.id} categories={catOptions} s={profileDefaults(s, parseHours(s.hours))} />
      </section>
    </>
  );
}
