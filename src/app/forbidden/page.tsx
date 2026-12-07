import Link from "next/link";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { getI18n } from "@/i18n/server";

export const metadata = { title: "403", robots: { index: false } };

export default async function Forbidden() {
  const [user, i] = await Promise.all([getCurrentUser(), getI18n()]);
  const { t } = i;
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">403</p>
      <h1 className="mt-2 text-3xl font-semibold">{t("e403.title")}</h1>
      <p className="mt-3 text-ink-600">{user ? t("e403.as", { role: i.role(user.role) }) : t("e403.signInNote")}</p>
      <div className="mt-8 flex justify-center gap-3">
        {user ? <Link href={dashboardPath(user.role)} className="btn-dark">{t("e403.dash")}</Link> : <Link href="/login" className="btn-dark">{t("nav.signIn")}</Link>}
        <Link href="/" className="btn-outline">{t("c.home")}</Link>
      </div>
    </div>
  );
}
