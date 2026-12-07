import { db } from "@/lib/db";
import { requireExpert } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";
import { getI18n } from "@/i18n/server";

export const metadata = { robots: { index: false } };

export default async function ExpertLayout({ children }: { children: React.ReactNode }) {
  const { expert } = await requireExpert();
  const { t } = await getI18n();
  const unread = await db.expertRequest.count({ where: { expertId: expert.id, expertUnread: true } });
  return (
    <DashShell
      title={t("xd.title")}
      subtitle={expert.name}
      nav={[
        { href: "/expert", label: t("xd.overview"), icon: "chart" },
        { href: "/expert/requests", label: t("xd.requests"), icon: "inbox", badge: unread },
        { href: "/expert/profile", label: t("xd.profile"), icon: "users" },
      ]}
    >
      {children}
    </DashShell>
  );
}
