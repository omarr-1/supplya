import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ExpertRequestDetail, expertRequestDetailInclude } from "@/components/expert-requests";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("ad.erTitle") };
}

export default async function AdminExpertRequest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requireRole("ADMIN");
  const req = await db.expertRequest.findUnique({ where: { id }, include: expertRequestDetailInclude });
  if (!req) notFound();
  return <ExpertRequestDetail req={req} viewer="admin" userId={admin.id} />;
}
