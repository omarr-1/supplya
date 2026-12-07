import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireExpert } from "@/lib/auth";
import { ExpertRequestDetail, expertRequestDetailInclude } from "@/components/expert-requests";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: t("xd.requests") };
}

export default async function ExpertRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, expert } = await requireExpert();
  // Authorization: only the assigned expert can open the request.
  const req = await db.expertRequest.findFirst({ where: { id, expertId: expert.id }, include: expertRequestDetailInclude });
  if (!req) notFound();
  if (req.expertUnread) await db.expertRequest.update({ where: { id }, data: { expertUnread: false } });
  return <ExpertRequestDetail req={req} viewer="expert" userId={user.id} />;
}
