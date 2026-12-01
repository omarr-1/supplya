import Link from "next/link";
import { Icon } from "./icons";
import { Cover, PremiumBadge, ProductImage, SupplierLogo, VerifiedBadge } from "./ui";
import { formatMoq, formatPrice, splitLines, yearsSince } from "@/lib/format";
import { SUPPLIER_TYPES, type SupplierType } from "@/lib/constants";

export type SupplierCardData = {
  slug: string; name: string; tagline: string | null; logoUrl: string | null; coverUrl?: string | null; governorate: string; city: string | null;
  verified: boolean; supplierType: string; yearEstablished: number | null; productsSummary: string; moq: number | null; moqUnit: string | null;
  industry: { name: string; icon: string }; premium?: boolean; _count?: { listings: number };
};

export function SupplierCard({ s }: { s: SupplierCardData }) {
  const years = yearsSince(s.yearEstablished);
  const products = splitLines(s.productsSummary).slice(0, 3);
  return (
    <article className="card group relative flex flex-col p-5 transition-colors hover:border-ink-400">
      <div className="flex items-start gap-4">
        <SupplierLogo name={s.name} url={s.logoUrl} size={52} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">
            <Link href={`/suppliers/${s.slug}`} className="before:absolute before:inset-0 group-hover:underline">
              {s.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
            <Icon name="pin" size={13} /> {s.city ? `${s.city}, ` : ""}{s.governorate}
          </p>
        </div>
      </div>
      {s.tagline && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{s.tagline}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.verified && <VerifiedBadge compact />}
        {s.premium && <PremiumBadge />}
        <span className="tag bg-ink-100 text-ink-600">{SUPPLIER_TYPES[s.supplierType as SupplierType] ?? s.supplierType}</span>
      </div>
      {products.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-ink-100 pt-3 text-[13px] text-ink-700">
          {products.map((p) => (
            <li key={p} className="flex gap-2"><span className="mt-[7px] h-1 w-1 shrink-0 bg-signal" />{p}</li>
          ))}
        </ul>
      )}
      <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-ink-100 pt-3 text-xs">
        <div><dt className="text-ink-400">Industry</dt><dd className="mt-0.5 truncate font-medium" title={s.industry.name}>{s.industry.name.split(" ")[0].replace(/,$/, "")}</dd></div>
        <div><dt className="text-ink-400">Experience</dt><dd className="mt-0.5 font-medium">{years !== null ? `${years} yrs` : "—"}</dd></div>
        <div><dt className="text-ink-400">MOQ</dt><dd className="mt-0.5 truncate font-medium">{s.moq ? formatMoq(s.moq, s.moqUnit) : "Flexible"}</dd></div>
      </dl>
    </article>
  );
}

export type ListingCardData = {
  slug: string; title: string; type: string; priceOnRequest: boolean; priceMin: number | null; priceMax: number | null; currency: string; priceUnit: string | null;
  moq: number | null; moqUnit: string | null; images: { url: string }[]; category: { icon: string; name: string };
  supplier: { name: string; slug: string; governorate: string; verified: boolean };
};

export function ListingCard({ l }: { l: ListingCardData }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors hover:border-ink-400">
      <div className="aspect-[4/3] border-b border-ink-200">
        <ProductImage url={l.images[0]?.url} icon={l.category.icon} alt={l.title} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        {l.type === "SERVICE" && <span className="tag mb-2 self-start bg-signal-50 text-signal-700">Custom manufacturing</span>}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          <Link href={`/products/${l.slug}`} className="before:absolute before:inset-0 group-hover:underline">{l.title}</Link>
        </h3>
        <p className="mt-2 font-mono text-[13px] font-medium text-ink-900">{formatPrice(l)}</p>
        <p className="mt-0.5 text-xs text-ink-500">MOQ {formatMoq(l.moq, l.moqUnit)}</p>
        <div className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-ink-600">
          {l.supplier.verified && <Icon name="verified" size={14} className="shrink-0 text-ok" />}
          <span className="truncate">{l.supplier.name}</span>
          <span className="text-ink-300">·</span>
          <span className="shrink-0">{l.supplier.governorate}</span>
        </div>
      </div>
    </article>
  );
}

export function SupplierFeatureCard({ s }: { s: SupplierCardData }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors hover:border-ink-400">
      <div className="h-28 border-b border-ink-200">
        <Cover url={s.coverUrl} icon={s.industry.icon} alt={`${s.name} facility`} />
      </div>
      <div className="flex flex-1 flex-col p-5 pt-0">
        <div className="relative z-10 -mt-7 mb-3"><SupplierLogo name={s.name} url={s.logoUrl} size={56} className="border-2 border-white" /></div>
        <h3 className="font-semibold leading-snug">
          <Link href={`/suppliers/${s.slug}`} className="before:absolute before:inset-0 group-hover:underline">{s.name}</Link>
        </h3>
        <p className="mt-1 text-xs text-ink-500">{s.industry.name} · {s.governorate}</p>
        {s.tagline && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{s.tagline}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {s.verified && <VerifiedBadge compact />}
          {s.premium && <PremiumBadge />}
        </div>
      </div>
    </article>
  );
}
