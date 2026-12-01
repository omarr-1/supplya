import "server-only";
import { revalidatePath } from "next/cache";
import type { Supplier } from "@prisma/client";
import { db } from "./db";
import { formToObject, supplierProfileSchema, zodErrors, type ActionState } from "./validation";
import { deletePublicImage, isFile, saveImage, UploadError } from "./uploads";

/** Shared by the supplier's own profile form and the admin edit form. Callers must authorize first. */
export async function applyProfileUpdate(supplier: Supplier, fd: FormData, opts: { byAdmin: boolean }): Promise<ActionState> {
  const values = formToObject(fd);
  const parsed = supplierProfileSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values, message: "Please fix the highlighted fields." };
  const d = parsed.data;
  if (d.industryId !== supplier.industryId) {
    const industry = await db.category.findFirst({ where: { id: d.industryId, active: true } });
    if (!industry) return { errors: { industryId: "Choose a valid industry" }, values };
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
      if (e instanceof UploadError) return { errors: { [field]: e.message }, values, message: e.message };
      throw e;
    }
  }
  const removeLogo = values.removeLogo === "on";
  const removeCover = values.removeCover === "on";
  const resubmit = !opts.byAdmin && supplier.status === "REJECTED";

  await db.supplier.update({
    where: { id: supplier.id },
    data: {
      name: d.name, tagline: d.tagline ?? null, description: d.description, industryId: d.industryId, supplierType: d.supplierType, governorate: d.governorate,
      city: d.city ?? null, address: d.address ?? null, yearEstablished: d.yearEstablished ?? null, employees: d.employees ?? null,
      capabilities: d.capabilities, productsSummary: d.productsSummary, certifications: d.certifications, exportMarkets: d.exportMarkets,
      moq: d.moq ?? null, moqUnit: d.moqUnit ?? null, phone: d.phone ?? null, email: d.email ?? null, website: d.website ?? null, whatsapp: d.whatsapp ?? null,
      ...(logoUrl ? { logoUrl } : removeLogo ? { logoUrl: null } : {}),
      ...(coverUrl ? { coverUrl } : removeCover ? { coverUrl: null } : {}),
      // A rejected profile is resubmitted for review when the supplier edits it.
      ...(resubmit ? { status: "PENDING", statusNote: null } : {}),
    },
  });
  if (logoUrl || removeLogo) await deletePublicImage(supplier.logoUrl);
  if (coverUrl || removeCover) await deletePublicImage(supplier.coverUrl);
  revalidatePath(`/suppliers/${supplier.slug}`);
  return { ok: true, message: resubmit ? "Profile saved and resubmitted for review." : "Profile saved." };
}
