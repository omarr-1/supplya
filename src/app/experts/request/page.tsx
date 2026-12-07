import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { publicExpertWhere } from "@/lib/queries";
import { Notice, SupplierLogo } from "@/components/ui";
import { ExpertRequestForm } from "@/components/expert-forms";
import { EXPERT_AREAS } from "@/lib/constants";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("er.metaTitle"), robots: { index: false } };
}

export default async function ExpertRequestPage({ searchParams }: { searchParams: Promise<{ expert?: string; area?: string }> }) {
  const sp = await searchParams;
  const i = await getI18n();
  const { t, L } = i;
  const user = await getCurrentUser();
  const expert = sp.expert ? await db.expert.findFirst({ where: { slug: sp.expert, ...publicExpertWhere } }) : null;
  const next = `/experts/request${sp.expert ? `?expert=${encodeURIComponent(sp.expert)}` : ""}`;
  const expertAreas = expert?.specialties.split(",").filter(Boolean);
  const area = sp.area && (EXPERT_AREAS as readonly string[]).includes(sp.area) ? sp.area : expertAreas?.[0] ?? "";
  const businessName = user?.role === "SUPPLIER" ? (await db.supplier.findUnique({ where: { ownerId: user.id }, select: { name: true } }))?.name ?? "" : user?.company ?? "";

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{t("er.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{expert ? t("er.titleDirect", { n: expert.name }) : t("er.titleGeneral")}</h1>
        <p className="mt-2 text-ink-600">{t("er.lede")}</p>

        {expert ? (
          <div className="card mt-6 flex items-center gap-4 p-4">
            <SupplierLogo name={expert.name} url={expert.avatarUrl} size={48} className="rounded-full" />
            <div className="min-w-0 text-sm">
              <Link href={`/experts/${expert.slug}`} className="font-semibold hover:underline">{expert.name}</Link>
              <p className="truncate text-ink-500">{L(expert, "headline")}</p>
            </div>
          </div>
        ) : (
          <div className="mt-6"><Notice>{t("er.routedNote")}</Notice></div>
        )}

        <div className="mt-8">
          {!user ? (
            <Notice>
              <p className="font-medium">{t("er.signInT")}</p>
              <p className="mt-1">{t("er.signInB")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn-dark btn-sm">{t("nav.signIn")}</Link>
                <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn-outline btn-sm">{t("er.createAccount")}</Link>
              </div>
            </Notice>
          ) : user.role !== "BUYER" && user.role !== "SUPPLIER" ? (
            <Notice tone="warn">{t("er.notAllowed", { role: i.role(user.role) })}</Notice>
          ) : (
            <ExpertRequestForm
              expertId={expert?.id}
              areas={expertAreas}
              defaults={{ area, businessName, contactName: user.name, contactEmail: user.email, contactPhone: user.phone ?? "" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
