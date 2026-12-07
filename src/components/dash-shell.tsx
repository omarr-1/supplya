import Link from "next/link";
import { Icon } from "./icons";

export type NavItem = { href: string; label: string; icon: string; badge?: number };

export function DashShell({ title, subtitle, nav, children }: { title: string; subtitle?: string; nav: NavItem[]; children: React.ReactNode }) {
  return (
    <div className="border-t border-ink-100 bg-ink-50/60">
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[230px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="mb-4 px-1">
            <p className="eyebrow">{title}</p>
            {subtitle && <p className="mt-1 truncate text-sm font-semibold">{subtitle}</p>}
          </div>
          <nav aria-label={title} className="flex gap-1 overflow-x-auto lg:flex-col">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="flex shrink-0 items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm text-ink-700 hover:bg-white hover:text-ink-900">
                <Icon name={n.icon} size={16} className="text-ink-400" />
                <span className="flex-1">{n.label}</span>
                {!!n.badge && <span className="rounded-[3px] bg-accent px-1.5 font-mono text-[11px] font-semibold text-white">{n.badge}</span>}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
