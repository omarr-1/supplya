import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";

export const metadata = { robots: { index: false } };

export default async function SupplierLayout({ children }: { children: React.ReactNode }) {
  const { supplier } = await requireSupplier();
  const [newRfqs, unreadMsgs] = await Promise.all([
    db.rfqRecipient.count({ where: { supplierId: supplier.id, viewedAt: null, rfq: { status: "OPEN" } } }),
    db.inquiry.count({ where: { supplierId: supplier.id, supplierUnread: true } }),
  ]);
  return (
    <DashShell
      title="Supplier dashboard"
      subtitle={supplier.name}
      nav={[
        { href: "/supplier", label: "Overview", icon: "chart" },
        { href: "/supplier/profile", label: "Company profile", icon: "factory" },
        { href: "/supplier/listings", label: "Listings", icon: "layers" },
        { href: "/supplier/rfqs", label: "RFQs", icon: "file", badge: newRfqs },
        { href: "/supplier/inquiries", label: "Inquiries", icon: "inbox", badge: unreadMsgs },
        { href: "/supplier/subscription", label: "Plan & billing", icon: "star" },
      ]}
    >
      {children}
    </DashShell>
  );
}
