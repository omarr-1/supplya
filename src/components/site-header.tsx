import Link from "next/link";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { Icon } from "./icons";

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[17px] font-semibold tracking-tight ${dark ? "text-white" : "text-ink-900"}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="2" fill={dark ? "#fff" : "#111418"} />
        <path d="M7 15.5c1 .9 2.6 1.5 4.3 1.5 2.3 0 3.7-1 3.7-2.5 0-3.4-7.6-1.8-7.6-5.3C7.4 7.8 8.9 7 11 7c1.5 0 2.9.4 3.9 1.2" fill="none" stroke={dark ? "#111418" : "#fff"} strokeWidth="1.8" strokeLinecap="round" />
        <rect x="16" y="16" width="3" height="3" fill="#D9480F" />
      </svg>
      Supplya
    </span>
  );
}

const NAV = [
  { href: "/suppliers", label: "Suppliers" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Industries" },
  { href: "/rfq/new", label: "Post an RFQ" },
  { href: "/pricing", label: "For manufacturers" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" aria-label="Supplya home" className="shrink-0"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-[4px] px-3 py-2 text-sm text-ink-700 hover:bg-ink-100 hover:text-ink-900">{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link href={dashboardPath(user.role)} className="btn-outline btn-sm">
                <Icon name="grid" size={15} /> {user.role === "ADMIN" ? "Admin" : user.role === "SUPPLIER" ? "Supplier dashboard" : "My account"}
              </Link>
              <form action={logoutAction}>
                <button className="btn-ghost btn-sm" type="submit"><Icon name="logout" size={15} /> Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Sign in</Link>
              <Link href="/register?type=supplier" className="btn-dark btn-sm">List your factory</Link>
            </>
          )}
        </div>
        <details className="group relative ml-auto lg:hidden">
          <summary className="btn-ghost btn-sm list-none cursor-pointer [&::-webkit-details-marker]:hidden" aria-label="Open menu">
            <Icon name="menu" size={20} />
          </summary>
          <div className="absolute right-0 top-11 w-64 rounded-md border border-ink-200 bg-white p-2 shadow-lg">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="block rounded-[4px] px-3 py-2 text-sm hover:bg-ink-100">{n.label}</Link>)}
            <div className="my-2 border-t border-ink-100" />
            {user ? (
              <>
                <Link href={dashboardPath(user.role)} className="block rounded-[4px] px-3 py-2 text-sm font-medium hover:bg-ink-100">Dashboard</Link>
                <form action={logoutAction}><button className="block w-full rounded-[4px] px-3 py-2 text-left text-sm hover:bg-ink-100" type="submit">Sign out</button></form>
              </>
            ) : (
              <>
                <Link href="/login" className="block rounded-[4px] px-3 py-2 text-sm hover:bg-ink-100">Sign in</Link>
                <Link href="/register" className="block rounded-[4px] px-3 py-2 text-sm font-medium hover:bg-ink-100">Create account</Link>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
