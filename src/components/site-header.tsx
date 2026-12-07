import Link from "next/link";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { getI18n } from "@/i18n/server";
import { logoutAction } from "@/app/actions/auth";
import { Icon } from "./icons";
import { LangSwitch } from "./lang-switch";

/** Rafid mark: two tributaries joining one stream ("rafid" means tributary). */
export function Mark({ dark = false, size = 24 }: { dark?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="3" fill={dark ? "#ffffff" : "#16181B"} />
      <path d="M5 7.5c4 0 5 4.5 8 4.5M5 16.5c4 0 5-4.5 8-4.5" fill="none" stroke={dark ? "#16181B" : "#ffffff"} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M13 12h6" fill="none" stroke="#0A8F62" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export async function Wordmark({ dark = false }: { dark?: boolean }) {
  const { t } = await getI18n();
  return (
    <span className={`inline-flex items-center gap-2 text-[18px] font-semibold tracking-tight ${dark ? "text-white" : "text-ink-900"}`}>
      <Mark dark={dark} />
      {t("brand")}
    </span>
  );
}

export async function SiteHeader() {
  const [user, { t }] = await Promise.all([getCurrentUser(), getI18n()]);
  const NAV = [
    { href: "/suppliers", label: t("nav.suppliers") },
    { href: "/products", label: t("nav.products") },
    { href: "/categories", label: t("nav.industries") },
    { href: "/rfq/new", label: t("nav.rfq") },
    { href: "/experts", label: t("nav.experts") },
    { href: "/pricing", label: t("nav.forSuppliers") },
  ];
  const dashLabel = user?.role === "ADMIN" ? t("nav.admin") : user?.role === "SUPPLIER" ? t("nav.supplierDash") : user?.role === "EXPERT" ? t("nav.expertDash") : t("nav.myAccount");
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-page flex h-16 items-center gap-5">
        <Link href="/" aria-label={t("nav.home")} className="shrink-0"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-[4px] px-2.5 py-2 text-sm text-ink-700 hover:bg-ink-100 hover:text-ink-900">{n.label}</Link>
          ))}
        </nav>
        <div className="ms-auto hidden items-center gap-1.5 xl:flex">
          <LangSwitch />
          {user ? (
            <>
              <Link href={dashboardPath(user.role)} className="btn-outline btn-sm"><Icon name="grid" size={15} /> {dashLabel}</Link>
              <form action={logoutAction}>
                <button className="btn-ghost btn-sm" type="submit"><Icon name="logout" size={15} className="flip-rtl" /> {t("nav.signOut")}</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">{t("nav.signIn")}</Link>
              <Link href="/register?type=supplier" className="btn-dark btn-sm">{t("nav.listFactory")}</Link>
            </>
          )}
        </div>
        <div className="ms-auto flex items-center gap-1 xl:hidden">
          <LangSwitch />
          <details className="group relative">
            <summary className="btn-ghost btn-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden" aria-label={t("nav.menu")}>
              <Icon name="menu" size={20} />
            </summary>
            <div className="absolute end-0 top-11 w-64 rounded-md border border-ink-200 bg-white p-2 shadow-lg">
              {NAV.map((n) => <Link key={n.href} href={n.href} className="block rounded-[4px] px-3 py-2 text-sm hover:bg-ink-100">{n.label}</Link>)}
              <div className="my-2 border-t border-ink-100" />
              {user ? (
                <>
                  <Link href={dashboardPath(user.role)} className="block rounded-[4px] px-3 py-2 text-sm font-medium hover:bg-ink-100">{dashLabel}</Link>
                  <form action={logoutAction}><button className="block w-full rounded-[4px] px-3 py-2 text-start text-sm hover:bg-ink-100" type="submit">{t("nav.signOut")}</button></form>
                </>
              ) : (
                <>
                  <Link href="/login" className="block rounded-[4px] px-3 py-2 text-sm hover:bg-ink-100">{t("nav.signIn")}</Link>
                  <Link href="/register" className="block rounded-[4px] px-3 py-2 text-sm font-medium hover:bg-ink-100">{t("nav.createAccount")}</Link>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
