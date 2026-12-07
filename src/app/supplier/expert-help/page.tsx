import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ExpertRequestsIndex } from "@/components/expert-requests";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("erq.title") };
}

export default async function SupplierExpertHelp() {
  const user = await requireRole("SUPPLIER", "/supplier/expert-help");
  const items = await db.expertRequest.findMany({ where: { requesterId: user.id }, orderBy: { updatedAt: "desc" }, include: { expert: { select: { name: true, slug: true, avatarUrl: true } } } });
  return <ExpertRequestsIndex items={items} basePath="/supplier/expert-help" />;
}
