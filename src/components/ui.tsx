import Link from "next/link";
import { Icon } from "./icons";
import { initials } from "@/lib/format";
import { getI18n } from "@/i18n/server";

export async function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  const { t } = await getI18n();
  return (
    <span className="tag bg-ok-100 text-ok" title={t("c.verifiedSupplier")}>
      <Icon name="verified" size={12} />
      {compact ? t("c.verified") : t("c.verifiedSupplier")}
    </span>
  );
}

export async function PremiumBadge() {
  const { t } = await getI18n();
  return (
    <span className="tag bg-ink-900 text-white">
      <Icon name="star" size={11} /> {t("c.premium")}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  APPROVED: "bg-ok-100 text-ok", ACTIVE: "bg-ok-100 text-ok", OPEN: "bg-ok-100 text-ok", COMPLETED: "bg-ok-100 text-ok",
  ACCEPTED: "bg-accent-50 text-accent-700",
  PENDING: "bg-amber-100 text-amber-800", NEW: "bg-amber-100 text-amber-800",
  DRAFT: "bg-ink-100 text-ink-600", CLOSED: "bg-ink-100 text-ink-600", EXPIRED: "bg-ink-100 text-ink-600", CANCELLED: "bg-ink-100 text-ink-600",
  REJECTED: "bg-red-100 text-red-700", SUSPENDED: "bg-red-100 text-red-700", REMOVED: "bg-red-100 text-red-700", DECLINED: "bg-red-100 text-red-700",
};

export async function StatusBadge({ status }: { status: string }) {
  const i = await getI18n();
  return <span className={`tag ${STATUS_STYLES[status] ?? "bg-ink-100 text-ink-600"}`}>{i.status(status)}</span>;
}

/** Logo, or a typographic monogram when none was uploaded. Optional brand colour fills the monogram. */
export function SupplierLogo({ name, url, size = 56, className = "", color, alt }: { name: string; url?: string | null; size?: number; className?: string; color?: string | null; alt?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt ?? name} width={size} height={size} className={`shrink-0 rounded-[4px] border border-ink-200 bg-white object-contain ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-[4px] font-mono font-semibold text-white ${color ? "" : "bg-ink-900"} ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34), background: color ?? undefined }}
    >
      {initials(name)}
    </div>
  );
}

/** Cover image, or a blueprint-style panel with the industry icon when none was uploaded. */
export function Cover({ url, icon, alt, className = "", color }: { url?: string | null; icon: string; alt: string; className?: string; color?: string | null }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`blueprint relative flex h-full w-full items-center justify-center overflow-hidden ${className}`} role="img" aria-label={alt}>
      <Icon name={icon} size={72} className="text-white/15" strokeWidth={1} />
      <div className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: color ?? "#0A8F62" }} />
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

export async function Pagination({ page, totalPages, makeHref }: { page: number; totalPages: number; makeHref: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const { t } = await getI18n();
  const pages: number[] = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) pages.push(p);
  return (
    <nav aria-label={t("c.pagination")} className="mt-10 flex flex-wrap items-center justify-center gap-1">
      {page > 1 ? <Link href={makeHref(page - 1)} className="btn-outline btn-sm">{t("c.previous")}</Link> : <span className="btn-outline btn-sm pointer-events-none opacity-40">{t("c.previous")}</span>}
      {pages.map((p) => (
        <Link key={p} href={makeHref(p)} aria-current={p === page ? "page" : undefined} className={`btn-sm btn min-w-9 ${p === page ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-100"}`}>
          {p}
        </Link>
      ))}
      {page < totalPages ? <Link href={makeHref(page + 1)} className="btn-outline btn-sm">{t("c.next")}</Link> : <span className="btn-outline btn-sm pointer-events-none opacity-40">{t("c.next")}</span>}
    </nav>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && <div className="mt-2 max-w-2xl text-sm text-ink-600">{description}</div>}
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

/** Readable text colour (black or white) for a hex background. */
export function contrastText(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#16181B" : "#ffffff";
}
