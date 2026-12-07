import { en, type Key } from "./en";
import { ar } from "./ar";

export type Locale = "en" | "ar";
export const LOCALES: Locale[] = ["en", "ar"];
export const LOCALE_COOKIE = "lang";
export type { Key };

const DICTS = { en, ar } as const;
type Vars = Record<string, string | number | null | undefined>;

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "ar";
}

function interpolate(s: string, vars?: Vars) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined || vars[k] === null ? `{${k}}` : String(vars[k])));
}

/** Everything a component needs to render in one locale. Works on server and client. */
export function makeI18n(locale: Locale) {
  const dict = DICTS[locale];
  const intlTag = locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  const numTag = locale === "ar" ? "ar-EG-u-nu-latn" : "en-US";

  const t = (key: Key, vars?: Vars) => interpolate(dict[key] ?? en[key] ?? key, vars);
  /** Translate a dynamic key (enum value, error code) and fall back to the raw value. */
  const tk = (key: string, vars?: Vars) => {
    const v = (dict as Record<string, string>)[key] ?? (en as Record<string, string>)[key];
    return v ? interpolate(v, vars) : null;
  };
  /** Messages coming back from server actions: "key|param1|param2" or plain text. */
  const tm = (msg: string | undefined | null) => {
    if (!msg) return "";
    const [key, ...params] = msg.split("|");
    const out = tk(key, { n: params[0], m: params[1], plan: params[2] });
    return out ?? msg;
  };

  const num = (n: number) => new Intl.NumberFormat(numTag).format(n);
  const date = (d: Date | string | null | undefined) =>
    d ? new Intl.DateTimeFormat(intlTag, { day: "numeric", month: "short", year: "numeric" }).format(new Date(d)) : "—";
  const ago = (d: Date | string) => {
    const s = Math.round((new Date(d).getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(intlTag, { numeric: "auto" });
    const abs = Math.abs(s);
    if (abs < 60) return rtf.format(s, "second");
    if (abs < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(s / 3600), "hour");
    if (abs < 2592000) return rtf.format(Math.round(s / 86400), "day");
    if (abs < 31536000) return rtf.format(Math.round(s / 2592000), "month");
    return rtf.format(Math.round(s / 31536000), "year");
  };
  const unit = (u: string | null | undefined) => (u ? tk(`unit.${u}`) ?? u : "");
  const moq = (n: number | null | undefined, u: string | null | undefined) => (n ? `${num(n)} ${unit(u) || unit("units")}` : t("c.noMinimum"));
  const price = (l: { priceOnRequest: boolean; priceMin: number | null; priceMax: number | null; currency: string; priceUnit: string | null }) => {
    if (l.priceOnRequest || l.priceMin == null) return t("c.priceOnRequest");
    const f = (v: number) => new Intl.NumberFormat(numTag, { maximumFractionDigits: 2 }).format(v);
    const range = l.priceMax && l.priceMax > l.priceMin ? `${f(l.priceMin)} – ${f(l.priceMax)}` : f(l.priceMin);
    const cur = locale === "ar" && l.currency === "EGP" ? "ج.م" : l.currency;
    return `${cur} ${range}${l.priceUnit ? ` / ${l.priceUnit}` : ""}`;
  };
  const money = (n: number) => (locale === "ar" ? `${num(n)} ج.م` : `EGP ${num(n)}`);

  /** Pick the Arabic version of a field when browsing in Arabic and it exists. */
  function L<T extends object>(obj: T, field: keyof T & string): string {
    const o = obj as Record<string, unknown>;
    if (locale === "ar") {
      const v = o[`${field}Ar`];
      if (typeof v === "string" && v.trim()) return v;
    }
    const base = o[field];
    return typeof base === "string" ? base : "";
  }

  return {
    locale,
    dir: (locale === "ar" ? "rtl" : "ltr") as "rtl" | "ltr",
    t, tk, tm, L,
    f: { num, date, ago, moq, price, unit, money },
    gov: (g: string | null | undefined) => (g ? tk(`gov.${g}`) ?? g : ""),
    stype: (s: string) => tk(`stype.${s}`) ?? s,
    status: (s: string) => tk(`status.${s}`) ?? s.toLowerCase(),
    area: (a: string) => tk(`area.${a}`) ?? a,
    role: (r: string) => tk(`role.${r}`) ?? r.toLowerCase(),
  };
}

export type I18n = ReturnType<typeof makeI18n>;
