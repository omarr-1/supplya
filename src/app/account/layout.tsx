import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";

export const metadata = { robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("BUYER", "/account");
  const [unreadQuotes, unreadMsgs] = await Promise.all([
    db.rfqResponse.count({ where: { rfq: { buyerId: user.id }, readByBuyer: false } }),
    db.inquiry.count({ where: { buyerId: user.id, buyerUnread: true } }),
  ]);
  return (
    <DashShell
      title="Buyer account"
      subtitle={user.name}
      nav={[
        { href: "/account", label: "Overview", icon: "grid" },
        { href: "/account/rfqs", label: "My RFQs", icon: "file", badge: unreadQuotes },
        { href: "/account/inquiries", label: "Messages", icon: "message", badge: unreadMsgs },
        { href: "/account/saved", label: "Saved suppliers", icon: "heart" },
        { href: "/account/profile", label: "Account details", icon: "users" },
      ]}
    >
      {children}
    </DashShell>
  );
}
