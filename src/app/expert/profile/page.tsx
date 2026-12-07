import Link from "next/link";
import { requireExpert } from "@/lib/auth";
import { Notice, PageHeader } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { getI18n } from "@/i18n/server";
import { ExpertProfileForm } from "./profile-form";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("xp.title") };
}

export default async function ExpertProfileEdit({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { expert } = await requireExpert();
  const { t } = await getI18n();
  return (
    <>
      <PageHeader eyebrow={t("xd.profile")} title={t("xp.title")} description={t("xp.lede")} actions={expert.status === "APPROVED" ? <Link href={`/experts/${expert.slug}`} className="btn-outline">{t("xd.viewPublic")}</Link> : undefined} />
      {welcome && <div className="mb-4"><Notice tone="ok">{t("pe.welcome")}</Notice></div>}
      <div className="mb-6"><SupplierStatusNotice status={expert.status} note={expert.statusNote} kind="expert" /></div>
      <ExpertProfileForm
        e={{
          name: expert.name, headline: expert.headline, headlineAr: expert.headlineAr ?? "", bio: expert.bio, bioAr: expert.bioAr ?? "", avatarUrl: expert.avatarUrl ?? "",
          specialties: expert.specialties, industries: expert.industries, languages: expert.languages, governorate: expert.governorate, city: expert.city ?? "",
          yearsExperience: expert.yearsExperience?.toString() ?? "", rateType: expert.rateType, rateMin: expert.rateMin?.toString() ?? "", rateMax: expert.rateMax?.toString() ?? "",
          freeConsultation: expert.freeConsultation, linkedinUrl: expert.linkedinUrl ?? "", website: expert.website ?? "", phone: expert.phone ?? "", email: expert.email ?? "",
        }}
      />
    </>
  );
}
