import { randomBytes } from "crypto";

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "item";
}

/** Slug with a short random suffix, unique enough without a DB round trip. */
export function uniqueSlug(s: string) {
  return `${slugify(s)}-${randomBytes(3).toString("hex")}`;
}

export function rfqReference() {
  const d = new Date();
  return `RFQ-${d.getFullYear().toString().slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
