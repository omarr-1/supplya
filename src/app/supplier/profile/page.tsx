import Link from "next/link";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { entitlementsFromSub } from "@/lib/subscriptions";
import { parseHours } from "@/lib/supplier-profile";
import { Notice, PageHeader } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { getI18n } from "@/i18n/server";
import { ProfileForm } from "./profile-form";
import { profileDefaults } from "@/lib/profile-defaults";
import { GalleryManager } from "./gallery-manager";
import { SectionsManager } from "./sections-manager";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("sd.profile") };
}

export default async function SupplierProfileEdit({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { supplier } = await requireSupplier();
  const { t, L } = await getI18n();
  const [categories, images, sections] = await Promise.all([
    activeCategories(),
    db.supplierImage.findMany({ where: { supplierId: supplier.id }, orderBy: { sortOrder: "asc" } }),
    db.supplierSection.findMany({ where: { supplierId: supplier.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
  ]);
  const ent = entitlementsFromSub(supplier.subscription);
  const catOptions = categories.map((c) => ({ value: c.id, label: L(c, "name") }));
  if (!catOptions.some((c) => c.value === supplier.industryId)) catOptions.push({ value: supplier.industryId, label: L(supplier.industry, "name") });

  return (
    <>
      <PageHeader eyebrow={t("sd.profile")} title={t("pe.title")} description={t("pe.lede")} actions={supplier.status === "APPROVED" ? <Link href={`/suppliers/${supplier.slug}`} className="btn-outline">{t("sd.viewPublic")}</Link> : undefined} />
      {welcome && <div className="mb-4"><Notice tone="ok">{t("pe.welcome")}</Notice></div>}
      <div className="mb-6"><SupplierStatusNotice status={supplier.status} note={supplier.statusNote} /></div>
      <ProfileForm categories={catOptions} s={profileDefaults(supplier, parseHours(supplier.hours))} />

      <section className="mt-12">
        <h2 className="font-semibold">{t("pe.sections")}</h2>
        <p className="mt-1 text-sm text-ink-500">{t("pe.sectionsLede")}</p>
        <div className="mt-4"><SectionsManager sections={sections.map((s) => ({ id: s.id, title: s.title, titleAr: s.titleAr ?? "", body: s.body, bodyAr: s.bodyAr ?? "" }))} /></div>
      </section>

      <section className="mt-12">
        <h2 className="font-semibold">{t("pe.gallery")}</h2>
        <p className="mt-1 text-sm text-ink-500">{t("pe.galleryLede")}</p>
        <div className="mt-4">
          {ent.gallery ? (
            <GalleryManager images={images.map((im) => ({ id: im.id, url: im.url, caption: im.caption }))} />
          ) : (
            <div className="hatch rounded-md border border-dashed border-ink-300 p-6 text-sm">
              {t("pe.galleryLocked")} <Link href="/supplier/subscription" className="link">{t("sd.comparePlans")}</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
