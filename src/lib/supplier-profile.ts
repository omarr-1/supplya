import "server-only";
import { revalidatePath } from "next/cache";
import type { Supplier } from "@prisma/client";
import { db } from "./db";
import { formToObject, supplierProfileSchema, zodErrors, type ActionState } from "./validation";
import { deletePublicImage, isFile, saveImage, UploadError } from "./uploads";

/** Shared by the supplier's own profile form and the admin edit form. Callers must authorize first. */
export async function applyProfileUpdate(supplier: Supplier, fd: FormData, opts: { byAdmin: boolean }): Promise<ActionState> {
  const values = formToObject(fd);
  const hoursDays = fd.getAll("hoursDays").map(String);
  const parsed = supplierProfileSchema.safeParse({ ...values, hoursDays });
  const valuesOut = { ...values, hoursDays: hoursDays.join(",") };
  if (!parsed.success) return { errors: zodErrors(parsed.error), values: valuesOut, message: "msg.fixFields" };
  const d = parsed.data;
  if (d.industryId !== supplier.industryId) {
    const industry = await db.category.findFirst({ where: { id: d.industryId, active: true } });
    if (!industry) return { errors: { industryId: "err.invalidChoice" }, values: valuesOut };
  }

  let logoUrl: string | undefined;
  let coverUrl: string | undefined;
  for (const field of ["logo", "cover"] as const) {
    const file = fd.get(field);
    if (!isFile(file)) continue;
    try {
      const url = await saveImage(field === "logo" ? "logos" : "covers", file);
      if (field === "logo") logoUrl = url;
      else coverUrl = url;
    } catch (e) {
      if (e instanceof UploadError) return { errors: { [field]: e.message }, values: valuesOut, message: e.message };
      throw e;
    }
  }
  const removeLogo = values.removeLogo === "on";
  const removeCover = values.removeCover === "on";
  const resubmit = !opts.byAdmin && supplier.status === "REJECTED";
  const hours = d.hoursDays.length ? JSON.stringify({ days: [...new Set(d.hoursDays)].sort(), open: d.hoursOpen, close: d.hoursClose }) : null;

  await db.supplier.update({
    where: { id: supplier.id },
    data: {
      name: d.name, nameAr: d.nameAr ?? null, tagline: d.tagline ?? null, taglineAr: d.taglineAr ?? null, description: d.description, descriptionAr: d.descriptionAr ?? null,
      industryId: d.industryId, supplierType: d.supplierType, governorate: d.governorate,
      city: d.city ?? null, address: d.address ?? null, yearEstablished: d.yearEstablished ?? null, employees: d.employees ?? null,
      capabilities: d.capabilities, productsSummary: d.productsSummary, certifications: d.certifications, exportMarkets: d.exportMarkets,
      moq: d.moq ?? null, moqUnit: d.moqUnit ?? null, phone: d.phone ?? null, email: d.email ?? null, website: d.website ?? null, whatsapp: d.whatsapp ?? null,
      brandColor: d.brandColor ?? null, linkedinUrl: d.linkedinUrl ?? null, facebookUrl: d.facebookUrl ?? null, instagramUrl: d.instagramUrl ?? null, youtubeUrl: d.youtubeUrl ?? null,
      hours,
      ...(logoUrl ? { logoUrl } : removeLogo ? { logoUrl: null } : {}),
      ...(coverUrl ? { coverUrl } : removeCover ? { coverUrl: null } : {}),
      // A rejected profile is resubmitted for review when the supplier edits it.
      ...(resubmit ? { status: "PENDING", statusNote: null } : {}),
    },
  });
  if (logoUrl || removeLogo) await deletePublicImage(supplier.logoUrl);
  if (coverUrl || removeCover) await deletePublicImage(supplier.coverUrl);
  revalidatePath(`/suppliers/${supplier.slug}`);
  return { ok: true, message: resubmit ? "msg.profileResubmitted" : "msg.profileSaved" };
}

export type Hours = { days: number[]; open: string; close: string };

export function parseHours(s: string | null | undefined): Hours | null {
  if (!s) return null;
  try {
    const v = JSON.parse(s);
    if (Array.isArray(v.days) && typeof v.open === "string" && typeof v.close === "string") return v;
  } catch {}
  return null;
}

/** Whether the business is open right now, in Cairo time. */
export function isOpenNow(h: Hours) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")?.value ?? "");
  const now = `${parts.find((p) => p.type === "hour")?.value}:${parts.find((p) => p.type === "minute")?.value}`;
  return h.days.includes(day) && now >= h.open && now < h.close;
}
