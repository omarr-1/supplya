import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";

export const metadata = { robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN", "/admin");
  const [pendingSuppliers, pendingListings, planRequests] = await Promise.all([
    db.supplier.count({ where: { status: "PENDING" } }),
    db.listing.count({ where: { status: "PENDING" } }),
    db.subscription.count({ where: { requestedPlanId: { not: null } } }),
  ]);
  return (
    <DashShell
      title="Admin"
      subtitle="Supplya operations"
      nav={[
        { href: "/admin", label: "Overview", icon: "chart" },
        { href: "/admin/suppliers", label: "Suppliers", icon: "factory", badge: pendingSuppliers },
        { href: "/admin/listings", label: "Listings", icon: "layers", badge: pendingListings },
        { href: "/admin/rfqs", label: "RFQs", icon: "file" },
        { href: "/admin/users", label: "Users", icon: "users" },
        { href: "/admin/categories", label: "Categories", icon: "grid" },
        { href: "/admin/subscriptions", label: "Subscriptions", icon: "star", badge: planRequests },
      ]}
    >
      {children}
    </DashShell>
  );
}
