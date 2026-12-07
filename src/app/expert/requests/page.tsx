import { db } from "@/lib/db";
import { requireExpert } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/ui";
import { ExpertRequestList } from "@/components/expert-requests";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("xd.requests") };
}

export default async function ExpertRequests() {
  const { expert } = await requireExpert();
  const { t } = await getI18n();
  const items = await db.expertRequest.findMany({ where: { expertId: expert.id }, orderBy: { updatedAt: "desc" }, include: { expert: { select: { name: true, slug: true, avatarUrl: true } } } });
  return (
    <>
      <PageHeader eyebrow={t("xd.requests")} title={t("xd.requests")} description={t("xd.requestsLede")} />
      {items.length === 0 ? <EmptyState title={t("xd.emptyT")} body={t("xd.emptyB")} /> : <ExpertRequestList items={items} basePath="/expert/requests" viewer="expert" />}
    </>
  );
}
