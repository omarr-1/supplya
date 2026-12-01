export function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatPrice(listing: { priceOnRequest: boolean; priceMin: number | null; priceMax: number | null; currency: string; priceUnit: string | null }) {
  if (listing.priceOnRequest || listing.priceMin == null) return "Price on request";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(v);
  const range = listing.priceMax && listing.priceMax > listing.priceMin ? `${fmt(listing.priceMin)} – ${fmt(listing.priceMax)}` : fmt(listing.priceMin);
  return `${listing.currency} ${range}${listing.priceUnit ? ` / ${listing.priceUnit}` : ""}`;
}

export function formatMoq(moq: number | null | undefined, unit: string | null | undefined) {
  if (!moq) return "No minimum";
  return `${formatNumber(moq)} ${unit || "units"}`;
}

export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
}

export function timeAgo(d: Date | string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  const units: [number, string][] = [[60, "minute"], [3600, "hour"], [86400, "day"], [2592000, "month"], [31536000, "year"]];
  let out = "";
  for (let i = units.length - 1; i >= 0; i--) {
    const [sec, name] = units[i];
    if (s >= sec) { const v = Math.floor(s / sec); out = `${v} ${name}${v > 1 ? "s" : ""} ago`; break; }
  }
  return out;
}

export function splitLines(s: string | null | undefined) {
  return (s || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
}

export function splitComma(s: string | null | undefined) {
  return (s || "").split(",").map((x) => x.trim()).filter(Boolean);
}

export function parseSpecs(s: string): { label: string; value: string }[] {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.filter((x) => x && typeof x.label === "string" && typeof x.value === "string") : [];
  } catch {
    return [];
  }
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

export function yearsSince(year: number | null | undefined) {
  if (!year) return null;
  return Math.max(0, new Date().getFullYear() - year);
}
