import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";
import { getI18n } from "@/i18n/server";

export const metadata = { robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("BUYER", "/account");
  const { t } = await getI18n();
  const [unreadQuotes, unreadMsgs, unreadHelp] = await Promise.all([
    db.rfqResponse.count({ where: { rfq: { buyerId: user.id }, readByBuyer: false } }),
    db.inquiry.count({ where: { buyerId: user.id, buyerUnread: true } }),
    db.expertRequest.count({ where: { requesterId: user.id, requesterUnread: true } }),
  ]);
  return (
    <DashShell
      title={t("acc.title")}
      subtitle={user.name}
      nav={[
        { href: "/account", label: t("acc.overview"), icon: "grid" },
        { href: "/account/rfqs", label: t("acc.rfqs"), icon: "file", badge: unreadQuotes },
        { href: "/account/inquiries", label: t("acc.messages"), icon: "message", badge: unreadMsgs },
        { href: "/account/expert-help", label: t("acc.expertHelp"), icon: "briefcase", badge: unreadHelp },
        { href: "/account/saved", label: t("acc.saved"), icon: "heart" },
        { href: "/account/profile", label: t("acc.details"), icon: "users" },
      ]}
    >
      {children}
    </DashShell>
  );
}
