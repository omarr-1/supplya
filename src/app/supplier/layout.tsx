import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";
import { getI18n } from "@/i18n/server";

export const metadata = { robots: { index: false } };

export default async function SupplierLayout({ children }: { children: React.ReactNode }) {
  const { user, supplier } = await requireSupplier();
  const { t, L } = await getI18n();
  const [newRfqs, unreadMsgs, unreadHelp] = await Promise.all([
    db.rfqRecipient.count({ where: { supplierId: supplier.id, viewedAt: null, rfq: { status: "OPEN" } } }),
    db.inquiry.count({ where: { supplierId: supplier.id, supplierUnread: true } }),
    db.expertRequest.count({ where: { requesterId: user.id, requesterUnread: true } }),
  ]);
  return (
    <DashShell
      title={t("sd.title")}
      subtitle={L(supplier, "name")}
      nav={[
        { href: "/supplier", label: t("sd.overview"), icon: "chart" },
        { href: "/supplier/profile", label: t("sd.profile"), icon: "factory" },
        { href: "/supplier/listings", label: t("sd.listings"), icon: "layers" },
        { href: "/supplier/rfqs", label: t("sd.rfqs"), icon: "file", badge: newRfqs },
        { href: "/supplier/inquiries", label: t("sd.inquiries"), icon: "inbox", badge: unreadMsgs },
        { href: "/supplier/expert-help", label: t("sd.expertHelp"), icon: "briefcase", badge: unreadHelp },
        { href: "/supplier/subscription", label: t("sd.plan"), icon: "star" },
      ]}
    >
      {children}
    </DashShell>
  );
}
