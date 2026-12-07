import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ExpertRequestDetail, expertRequestDetailInclude } from "@/components/expert-requests";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("erq.title") };
}

export default async function SupplierExpertRequest({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { id } = await params;
  const { sent } = await searchParams;
  const user = await requireRole("SUPPLIER", `/supplier/expert-help/${id}`);
  const req = await db.expertRequest.findFirst({ where: { id, requesterId: user.id }, include: expertRequestDetailInclude });
  if (!req) notFound();
  if (req.requesterUnread) await db.expertRequest.update({ where: { id }, data: { requesterUnread: false } });
  return <ExpertRequestDetail req={req} viewer="requester" userId={user.id} sent={!!sent} />;
}
