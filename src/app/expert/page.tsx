import Link from "next/link";
import { db } from "@/lib/db";
import { requireExpert } from "@/lib/auth";
import { EmptyState, PageHeader, Stat } from "@/components/ui";
import { SupplierStatusNotice } from "@/components/supplier-status";
import { ExpertRequestList } from "@/components/expert-requests";
import { Icon } from "@/components/icons";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("xd.title") };
}

export default async function ExpertHome() {
  const { expert } = await requireExpert();
  const { t, f } = await getI18n();
  const [counts, recent] = await Promise.all([
    db.expertRequest.groupBy({ by: ["status"], where: { expertId: expert.id }, _count: true }),
    db.expertRequest.findMany({ where: { expertId: expert.id }, orderBy: { updatedAt: "desc" }, take: 5, include: { expert: { select: { name: true, slug: true, avatarUrl: true } } } }),
  ]);
  const c = Object.fromEntries(counts.map((x) => [x.status, x._count]));
  return (
    <>
      <PageHeader
        eyebrow={t("xd.overview")}
        title={t("xd.welcome", { name: expert.name.split(" ")[0] })}
        actions={expert.status === "APPROVED" ? <Link href={`/experts/${expert.slug}`} className="btn-outline"><Icon name="eye" size={16} /> {t("xd.viewPublic")}</Link> : undefined}
      />
      <div className="mb-6"><SupplierStatusNotice status={expert.status} note={expert.statusNote} kind="expert" /></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label={t("xd.statNew")} value={f.num(c.NEW ?? 0)} />
        <Stat label={t("xd.statActive")} value={f.num(c.ACCEPTED ?? 0)} />
        <Stat label={t("xd.statDone")} value={f.num(c.COMPLETED ?? 0)} />
        <Stat label={t("xd.statViews")} value={f.num(expert.profileViews)} />
      </div>
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">{t("xd.recent")}</h2>
          <Link href="/expert/requests" className="btn-ghost btn-sm">{t("c.viewAll")}</Link>
        </div>
        {recent.length === 0 ? <EmptyState title={t("xd.emptyT")} body={t("xd.emptyB")} /> : <ExpertRequestList items={recent} basePath="/expert/requests" viewer="expert" />}
      </section>
    </>
  );
}
