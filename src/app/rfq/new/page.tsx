import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { activeCategories, publicSupplierWhere } from "@/lib/queries";
import { Notice, SupplierLogo } from "@/components/ui";
import { getI18n } from "@/i18n/server";
import { RfqForm } from "./rfq-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("rfq.metaTitle"), description: t("rfq.lede"), robots: { index: false } };
}

export default async function NewRfqPage({ searchParams }: { searchParams: Promise<{ supplier?: string; listing?: string; category?: string }> }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, L } = i;
  const user = await getCurrentUser();
  const next = `/rfq/new${sp.supplier || sp.listing || sp.category ? `?${new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][])}` : ""}`;
  const [categories, supplier, listing] = await Promise.all([
    activeCategories(),
    sp.supplier ? db.supplier.findFirst({ where: { slug: sp.supplier, ...publicSupplierWhere }, select: { id: true, name: true, nameAr: true, slug: true, logoUrl: true, brandColor: true, industryId: true } }) : null,
    sp.listing ? db.listing.findFirst({ where: { slug: sp.listing, status: "APPROVED" }, select: { id: true, title: true, titleAr: true, categoryId: true, moqUnit: true } }) : null,
  ]);
  const defaultCategory = listing?.categoryId ?? supplier?.industryId ?? categories.find((c) => c.slug === sp.category)?.id;

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{t("rfq.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("rfq.title")}</h1>
        <p className="mt-2 text-ink-600">{t("rfq.lede")}</p>

        {supplier && (
          <div className="card mt-6 flex items-center gap-4 p-4">
            <SupplierLogo name={supplier.name} url={supplier.logoUrl} size={44} color={supplier.brandColor} />
            <div className="text-sm">
              <p className="text-ink-500">{t("rfq.sendingTo")}</p>
              <p className="font-semibold">{L(supplier, "name")}{listing ? ` — ${L(listing, "title")}` : ""}</p>
            </div>
          </div>
        )}

        <div className="mt-8">
          {!user ? (
            <Notice>
              <p className="font-medium">{t("rfq.signInT")}</p>
              <p className="mt-1">{t("rfq.signInB")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn-dark btn-sm">{t("nav.signIn")}</Link>
                <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn-outline btn-sm">{t("rfq.createBuyer")}</Link>
              </div>
            </Notice>
          ) : user.role !== "BUYER" ? (
            <Notice tone="warn">{t("rfq.buyersOnly", { role: i.role(user.role) })}</Notice>
          ) : (
            <RfqForm
              categories={categories.map((c) => ({ value: c.id, label: L(c, "name") }))}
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
