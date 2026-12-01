import Link from "next/link";
import { Icon } from "./icons";
import { initials } from "@/lib/format";

export function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="tag bg-ok-100 text-ok" title="Verified by Supplya">
      <Icon name="verified" size={12} />
      {compact ? "Verified" : "Verified supplier"}
    </span>
  );
}

export function PremiumBadge() {
  return (
    <span className="tag bg-ink-900 text-white" title="Premium member">
      <Icon name="star" size={11} /> Premium
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  APPROVED: "bg-ok-100 text-ok",
  ACTIVE: "bg-ok-100 text-ok",
  OPEN: "bg-ok-100 text-ok",
  PENDING: "bg-amber-100 text-amber-800",
  DRAFT: "bg-ink-100 text-ink-600",
  REJECTED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-red-100 text-red-700",
  REMOVED: "bg-red-100 text-red-700",
  CLOSED: "bg-ink-100 text-ink-600",
  EXPIRED: "bg-ink-100 text-ink-600",
  CANCELLED: "bg-ink-100 text-ink-600",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`tag ${STATUS_STYLES[status] ?? "bg-ink-100 text-ink-600"}`}>{status.toLowerCase()}</span>;
}

/** Supplier logo, or a typographic monogram when none was uploaded. */
export function SupplierLogo({ name, url, size = 56, className = "" }: { name: string; url?: string | null; size?: number; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={`${name} logo`} width={size} height={size} className={`shrink-0 rounded-[4px] border border-ink-200 bg-white object-contain ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-[4px] bg-ink-900 font-mono font-semibold text-white ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }}
    >
      {initials(name)}
    </div>
  );
}

/** Cover image, or a blueprint-style panel with the industry icon when none was uploaded. */
export function Cover({ url, icon, alt, className = "" }: { url?: string | null; icon: string; alt: string; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`blueprint relative flex h-full w-full items-center justify-center overflow-hidden ${className}`} role="img" aria-label={alt}>
      <Icon name={icon} size={72} className="text-white/15" strokeWidth={1} />
      <div className="absolute inset-x-0 bottom-0 h-px bg-signal/60" />
    </div>
  );
}

export function ProductImage({ url, icon, alt, className = "" }: { url?: string | null; icon: string; alt: string; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`hatch flex h-full w-full items-center justify-center bg-ink-50 ${className}`} role="img" aria-label={alt}>
      <Icon name={icon} size={44} className="text-ink-300" strokeWidth={1.2} />
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="card hatch flex flex-col items-center px-6 py-14 text-center">
      <p className="text-base font-medium">{title}</p>
      {body && <p className="mt-1 max-w-md text-sm text-ink-500">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ page, totalPages, makeHref }: { page: number; totalPages: number; makeHref: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const pages: number[] = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) pages.push(p);
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1">
      {page > 1 ? <Link href={makeHref(page - 1)} className="btn-outline btn-sm">Previous</Link> : <span className="btn-outline btn-sm pointer-events-none opacity-40">Previous</span>}
      {pages.map((p) => (
        <Link key={p} href={makeHref(p)} aria-current={p === page ? "page" : undefined} className={`btn-sm btn min-w-9 ${p === page ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-100"}`}>
          {p}
        </Link>
      ))}
      {page < totalPages ? <Link href={makeHref(page + 1)} className="btn-outline btn-sm">Next</Link> : <span className="btn-outline btn-sm pointer-events-none opacity-40">Next</span>}
    </nav>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-ink-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "ok" | "error"; children: React.ReactNode }) {
  const styles = {
    info: "border-ink-200 bg-ink-50 text-ink-700",
    warn: "border-amber-200 bg-amber-50 text-amber-900",
    ok: "border-green-200 bg-green-50 text-green-900",
    error: "border-red-200 bg-red-50 text-red-800",
  }[tone];
  return <div className={`rounded-[4px] border px-4 py-3 text-sm ${styles}`}>{children}</div>;
}
