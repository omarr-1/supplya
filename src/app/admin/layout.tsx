import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DashShell } from "@/components/dash-shell";
import { getI18n } from "@/i18n/server";

export const metadata = { robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN", "/admin");
  const { t } = await getI18n();
  const [pendingSuppliers, pendingListings, planRequests, pendingExperts, unrouted] = await Promise.all([
    db.supplier.count({ where: { status: "PENDING" } }),
    db.listing.count({ where: { status: "PENDING" } }),
    db.subscription.count({ where: { requestedPlanId: { not: null } } }),
    db.expert.count({ where: { status: "PENDING" } }),
    db.expertRequest.count({ where: { status: "NEW", expertId: null } }),
  ]);
  return (
    <DashShell
      title={t("ad.title")}
      subtitle={t("ad.subtitle")}
      nav={[
        { href: "/admin", label: t("ad.overview"), icon: "chart" },
        { href: "/admin/suppliers", label: t("ad.suppliers"), icon: "factory", badge: pendingSuppliers },
        { href: "/admin/listings", label: t("ad.listings"), icon: "layers", badge: pendingListings },
        { href: "/admin/rfqs", label: t("ad.rfqs"), icon: "file" },
        { href: "/admin/experts", label: t("ad.experts"), icon: "briefcase", badge: pendingExperts },
        { href: "/admin/expert-requests", label: t("ad.expertRequests"), icon: "lifebuoy", badge: unrouted },
        { href: "/admin/users", label: t("ad.users"), icon: "users" },
        { href: "/admin/categories", label: t("ad.categories"), icon: "grid" },
        { href: "/admin/subscriptions", label: t("ad.subscriptions"), icon: "star", badge: planRequests },
      ]}
    >
      {children}
    </DashShell>
  );
}
