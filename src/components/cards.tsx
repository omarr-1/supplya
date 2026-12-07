import Link from "next/link";
import { Icon } from "./icons";
import { Cover, PremiumBadge, ProductImage, SupplierLogo, VerifiedBadge } from "./ui";
import { splitLines, yearsSince } from "@/lib/format";
import { getI18n } from "@/i18n/server";

export type SupplierCardData = {
  slug: string; name: string; nameAr?: string | null; tagline: string | null; taglineAr?: string | null; logoUrl: string | null; coverUrl?: string | null;
  governorate: string; city: string | null; verified: boolean; supplierType: string; yearEstablished: number | null; productsSummary: string;
  moq: number | null; moqUnit: string | null; brandColor?: string | null;
  industry: { name: string; nameAr?: string | null; icon: string }; premium?: boolean;
};

export async function SupplierCard({ s }: { s: SupplierCardData }) {
  const i = await getI18n();
  const { t, L, f } = i;
  const years = yearsSince(s.yearEstablished);
  const products = splitLines(s.productsSummary).slice(0, 3);
  const name = L(s, "name");
  const tagline = L(s, "tagline");
  return (
    <article className="card group relative flex flex-col p-5 transition-colors hover:border-ink-400">
      <div className="flex items-start gap-4">
        <SupplierLogo name={s.name} url={s.logoUrl} size={52} color={s.brandColor} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">
            <Link href={`/suppliers/${s.slug}`} className="before:absolute before:inset-0 group-hover:underline">{name}</Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
            <Icon name="pin" size={13} /> {s.city ? `${s.city}${i.locale === "ar" ? "، " : ", "}` : ""}{i.gov(s.governorate)}
          </p>
        </div>
      </div>
      {tagline && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{tagline}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.verified && <VerifiedBadge compact />}
        {s.premium && <PremiumBadge />}
        <span className="tag bg-ink-100 text-ink-600">{i.stype(s.supplierType)}</span>
      </div>
      {products.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-ink-100 pt-3 text-[13px] text-ink-700">
          {products.map((p) => (
            <li key={p} className="flex gap-2"><span className="mt-[7px] h-1 w-1 shrink-0 bg-accent" />{p}</li>
          ))}
        </ul>
      )}
      <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-ink-100 pt-3 text-xs">
        <div><dt className="text-ink-400">{t("c.industry")}</dt><dd className="mt-0.5 truncate font-medium" title={L(s.industry, "name")}>{L(s.industry, "name")}</dd></div>
        <div><dt className="text-ink-400">{t("c.experience")}</dt><dd className="mt-0.5 font-medium">{years !== null ? t("c.yrs", { n: years }) : "—"}</dd></div>
        <div><dt className="text-ink-400">{t("c.moq")}</dt><dd className="mt-0.5 truncate font-medium">{s.moq ? f.moq(s.moq, s.moqUnit) : t("c.flexible")}</dd></div>
      </dl>
    </article>
  );
}

export type ListingCardData = {
  slug: string; title: string; titleAr?: string | null; type: string; priceOnRequest: boolean; priceMin: number | null; priceMax: number | null; currency: string; priceUnit: string | null;
  moq: number | null; moqUnit: string | null; images: { url: string }[]; category: { icon: string; name: string };
  supplier: { name: string; nameAr?: string | null; slug: string; governorate: string; verified: boolean };
};

export async function ListingCard({ l, pinned = false }: { l: ListingCardData; pinned?: boolean }) {
  const i = await getI18n();
  const { t, L, f } = i;
  const title = L(l, "title");
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors hover:border-ink-400">
      <div className="relative aspect-[4/3] border-b border-ink-200">
        <ProductImage url={l.images[0]?.url} icon={l.category.icon} alt={title} />
        {pinned && <span className="tag absolute start-2 top-2 bg-white/95 text-ink-800"><Icon name="pin2" size={11} />{t("sp.pinned")}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {l.type === "SERVICE" && <span className="tag mb-2 self-start bg-accent-50 text-accent-700">{t("c.customMfg")}</span>}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          <Link href={`/products/${l.slug}`} className="before:absolute before:inset-0 group-hover:underline">{title}</Link>
        </h3>
        <p className="mt-2 font-mono text-[13px] font-medium text-ink-900">{f.price(l)}</p>
        <p className="mt-0.5 text-xs text-ink-500">{t("c.moqValue", { n: f.moq(l.moq, l.moqUnit) })}</p>
        <div className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-ink-600">
          {l.supplier.verified && <Icon name="verified" size={14} className="shrink-0 text-ok" />}
          <span className="truncate">{L(l.supplier, "name")}</span>
          <span className="text-ink-300">·</span>
          <span className="shrink-0">{i.gov(l.supplier.governorate)}</span>
        </div>
      </div>
    </article>
  );
}

export async function SupplierFeatureCard({ s }: { s: SupplierCardData }) {
  const i = await getI18n();
  const name = i.L(s, "name");
  const tagline = i.L(s, "tagline");
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors hover:border-ink-400">
      <div className="h-28 border-b border-ink-200">
        <Cover url={s.coverUrl} icon={s.industry.icon} alt={i.t("sp.facilityAlt", { name })} color={s.brandColor} />
      </div>
      <div className="flex flex-1 flex-col p-5 pt-0">
        <div className="relative z-10 -mt-7 mb-3"><SupplierLogo name={s.name} url={s.logoUrl} size={56} color={s.brandColor} className="border-2 border-white" /></div>
        <h3 className="font-semibold leading-snug">
          <Link href={`/suppliers/${s.slug}`} className="before:absolute before:inset-0 group-hover:underline">{name}</Link>
        </h3>
        <p className="mt-1 text-xs text-ink-500">{i.L(s.industry, "name")} · {i.gov(s.governorate)}</p>
        {tagline && <p className="mt-3 line-clamp-2 text-sm text-ink-600">{tagline}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {s.verified && <VerifiedBadge compact />}
          {s.premium && <PremiumBadge />}
        </div>
      </div>
    </article>
  );
}

export type ExpertCardData = {
  slug: string; name: string; headline: string; headlineAr?: string | null; avatarUrl: string | null; specialties: string; governorate: string;
  yearsExperience: number | null; verified: boolean; rateType: string; rateMin: number | null; rateMax: number | null; freeConsultation: boolean; languages: string;
};

export async function rateLabel(e: Pick<ExpertCardData, "rateType" | "rateMin" | "rateMax">) {
  const i = await getI18n();
  const per = i.tk(`rate.${e.rateType}`) ?? "";
  if (e.rateMin != null && e.rateMax != null && e.rateMax > e.rateMin) return i.t("ex.rateRange", { n: i.f.num(e.rateMin), m: i.f.num(e.rateMax), per });
  if (e.rateMin != null) return i.t("ex.rateFrom", { n: i.f.num(e.rateMin), per });
  return i.t("ex.rateAsk");
}

export async function ExpertCard({ e }: { e: ExpertCardData }) {
  const i = await getI18n();
  const { t, L } = i;
  const areas = e.specialties.split(",").filter(Boolean);
  const rate = await rateLabel(e);
  return (
    <article className="card group relative flex flex-col p-5 transition-colors hover:border-ink-400">
      <div className="flex items-start gap-4">
        <SupplierLogo name={e.name} url={e.avatarUrl} size={56} className="rounded-full" alt={t("ex.avatarAlt", { n: e.name })} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">
            <Link href={`/experts/${e.slug}`} className="before:absolute before:inset-0 group-hover:underline">{e.name}</Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-600">{L(e, "headline")}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {e.verified && <span className="tag bg-ok-100 text-ok"><Icon name="verified" size={12} />{t("ex.verified")}</span>}
        {e.freeConsultation && <span className="tag bg-accent-50 text-accent-700">{t("ex.freeConsult")}</span>}
      </div>
      <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-ink-100 pt-3">
        {areas.map((a) => <li key={a} className="chip">{i.area(a)}</li>)}
      </ul>
      <dl className="mt-auto grid grid-cols-2 gap-2 pt-4 text-xs">
        <div><dt className="text-ink-400">{t("c.experience")}</dt><dd className="mt-0.5 font-medium">{e.yearsExperience != null ? t("c.yrs", { n: e.yearsExperience }) : "—"}</dd></div>
        <div><dt className="text-ink-400">{t("ex.location")}</dt><dd className="mt-0.5 truncate font-medium">{i.gov(e.governorate)}</dd></div>
        <div className="col-span-2"><dt className="text-ink-400">{t("ex.rates")}</dt><dd className="mt-0.5 font-medium">{rate}</dd></div>
      </dl>
    </article>
  );
}
