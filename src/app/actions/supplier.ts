"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireSupplier } from "@/lib/auth";
import { formToObject, listingSchema, sectionSchema, zodErrors, type ActionState } from "@/lib/validation";
import { applyProfileUpdate } from "@/lib/supplier-profile";
import { deletePublicImage, isFile, saveImage, UploadError } from "@/lib/uploads";
import { entitlementsFor } from "@/lib/subscriptions";
import { uniqueSlug } from "@/lib/slug";

const MAX_LISTING_IMAGES = 6;
const MAX_GALLERY_IMAGES = 12;
const MAX_SECTIONS = 8;

export async function updateProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supplier } = await requireSupplier();
  const res = await applyProfileUpdate(supplier, fd, { byAdmin: false });
  if (res?.ok) revalidatePath("/supplier/profile");
  return res;
}

export async function addGalleryImagesAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supplier } = await requireSupplier();
  const ent = await entitlementsFor(supplier.id);
  if (!ent.gallery) return { message: "msg.galleryLocked" };
  const files = fd.getAll("images").filter(isFile);
  if (files.length === 0) return { errors: { images: "err.chooseImage" } };
  const count = await db.supplierImage.count({ where: { supplierId: supplier.id } });
  if (count + files.length > MAX_GALLERY_IMAGES) return { errors: { images: `err.maxImages|${MAX_GALLERY_IMAGES}` } };
  try {
    for (const [i, f] of files.entries()) {
      const url = await saveImage("gallery", f);
      await db.supplierImage.create({ data: { supplierId: supplier.id, url, caption: String(fd.get("caption") || "").slice(0, 120) || null, sortOrder: count + i } });
    }
  } catch (e) {
    if (e instanceof UploadError) return { errors: { images: e.message } };
    throw e;
  }
  revalidatePath("/supplier/profile");
  revalidatePath(`/suppliers/${supplier.slug}`);
  return { ok: true, message: "msg.galleryAdded" };
}

export async function deleteGalleryImageAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  const img = await db.supplierImage.findFirst({ where: { id: String(fd.get("imageId")), supplierId: supplier.id } });
  if (!img) return;
  await db.supplierImage.delete({ where: { id: img.id } });
  await deletePublicImage(img.url);
  revalidatePath("/supplier/profile");
}

// ---------- Custom profile sections ----------

export async function saveSectionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supplier } = await requireSupplier();
  const values = formToObject(fd);
  const parsed = sectionSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const id = values.sectionId;
  if (id) {
    const sec = await db.supplierSection.findFirst({ where: { id, supplierId: supplier.id } });
    if (!sec) return { message: "msg.notFound" };
    await db.supplierSection.update({ where: { id }, data: { title: parsed.data.title, titleAr: parsed.data.titleAr ?? null, body: parsed.data.body, bodyAr: parsed.data.bodyAr ?? null } });
  } else {
    const count = await db.supplierSection.count({ where: { supplierId: supplier.id } });
    if (count >= MAX_SECTIONS) return { message: `msg.sectionLimit|${MAX_SECTIONS}`, values };
    await db.supplierSection.create({ data: { supplierId: supplier.id, title: parsed.data.title, titleAr: parsed.data.titleAr ?? null, body: parsed.data.body, bodyAr: parsed.data.bodyAr ?? null, sortOrder: count } });
  }
  revalidatePath("/supplier/profile");
  revalidatePath(`/suppliers/${supplier.slug}`);
  return { ok: true, message: "msg.sectionSaved" };
}

export async function deleteSectionAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  await db.supplierSection.deleteMany({ where: { id: String(fd.get("sectionId")), supplierId: supplier.id } });
  await normalizeSections(supplier.id);
  revalidatePath("/supplier/profile");
  revalidatePath(`/suppliers/${supplier.slug}`);
}

export async function moveSectionAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  const list = await db.supplierSection.findMany({ where: { supplierId: supplier.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  const i = list.findIndex((s) => s.id === fd.get("sectionId"));
  const j = fd.get("dir") === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await db.$transaction(list.map((s, k) => db.supplierSection.update({ where: { id: s.id }, data: { sortOrder: k } })));
  revalidatePath("/supplier/profile");
  revalidatePath(`/suppliers/${supplier.slug}`);
}

async function normalizeSections(supplierId: string) {
  const list = await db.supplierSection.findMany({ where: { supplierId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  await db.$transaction(list.map((s, k) => db.supplierSection.update({ where: { id: s.id }, data: { sortOrder: k } })));
}

// ---------- Listings ----------

function readSpecs(fd: FormData) {
  const labels = fd.getAll("specLabel").map(String);
  const vals = fd.getAll("specValue").map(String);
  return labels.map((label, i) => ({ label: label.trim(), value: (vals[i] ?? "").trim() })).filter((r) => r.label || r.value);
}

export async function saveListingAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supplier } = await requireSupplier();
  const values = formToObject(fd);
  const listingId = values.listingId || undefined;
  const specs = readSpecs(fd);
  const parsed = listingSchema.safeParse({ ...values, specs, priceOnRequest: values.priceOnRequest === "on" });
  const valuesOut = { ...values, specsJson: JSON.stringify(specs) };
  if (!parsed.success) {
    const errors = zodErrors(parsed.error);
    if (errors.specs) errors.specs = "err.specRow";
    return { errors, values: valuesOut, message: "msg.fixFields" };
  }
  const d = parsed.data;
  const category = await db.category.findFirst({ where: { id: d.categoryId, active: true } });
  const existing = listingId ? await db.listing.findFirst({ where: { id: listingId, supplierId: supplier.id }, include: { images: true } }) : null;
  if (!category && d.categoryId !== existing?.categoryId) return { errors: { categoryId: "err.invalidChoice" }, values: valuesOut };
  if (listingId && !existing) return { message: "msg.listingNotFound" };

  // Plan limit on listings (drafts count too, so the limit cannot be bypassed).
  if (!existing) {
    const ent = await entitlementsFor(supplier.id);
    if (ent.maxListings >= 0) {
      const count = await db.listing.count({ where: { supplierId: supplier.id } });
      if (count >= ent.maxListings) return { message: `msg.listingLimit|${ent.planName}|${ent.maxListings}`, values: valuesOut };
    }
  }

  const removeIds = fd.getAll("removeImage").map(String);
  const keptCount = (existing?.images.length ?? 0) - (existing?.images.filter((i) => removeIds.includes(i.id)).length ?? 0);
  const files = fd.getAll("images").filter(isFile);
  if (keptCount + files.length > MAX_LISTING_IMAGES) return { errors: { images: `err.maxImages|${MAX_LISTING_IMAGES}` }, values: valuesOut };
  const newUrls: string[] = [];
  try {
    for (const f of files) newUrls.push(await saveImage("listings", f));
  } catch (e) {
    if (e instanceof UploadError) return { errors: { images: e.message }, values: valuesOut };
    throw e;
  }

  // Any edit to a public listing sends it back to moderation; only approved listings are public.
  const status = d.submit === "draft" ? "DRAFT" : "PENDING";
  const data = {
    title: d.title, titleAr: d.titleAr ?? null, type: d.type, categoryId: d.categoryId, description: d.description, descriptionAr: d.descriptionAr ?? null,
    capabilities: d.capabilities, specs: JSON.stringify(d.specs),
    priceOnRequest: d.priceOnRequest, priceMin: d.priceOnRequest ? null : d.priceMin ?? null, priceMax: d.priceOnRequest ? null : d.priceMax ?? null,
    priceUnit: d.priceUnit ?? null, moq: d.moq ?? null, moqUnit: d.moqUnit ?? null, leadTimeDays: d.leadTimeDays ?? null, status, moderationNote: null,
  };

  let id: string;
  if (existing) {
    await db.listing.update({ where: { id: existing.id }, data });
    const toRemove = existing.images.filter((i) => removeIds.includes(i.id));
    if (toRemove.length) {
      await db.listingImage.deleteMany({ where: { id: { in: toRemove.map((i) => i.id) } } });
      for (const i of toRemove) await deletePublicImage(i.url);
    }
    id = existing.id;
  } else {
    const last = await db.listing.aggregate({ where: { supplierId: supplier.id }, _max: { profileOrder: true } });
    const created = await db.listing.create({ data: { ...data, supplierId: supplier.id, slug: uniqueSlug(d.title), profileOrder: (last._max.profileOrder ?? -1) + 1 } });
    id = created.id;
  }
  for (const [i, url] of newUrls.entries()) await db.listingImage.create({ data: { listingId: id, url, sortOrder: keptCount + i } });

  revalidatePath("/supplier/listings");
  redirect(`/supplier/listings?saved=${status === "DRAFT" ? "draft" : "pending"}`);
}

export async function deleteListingAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  const listing = await db.listing.findFirst({ where: { id: String(fd.get("listingId")), supplierId: supplier.id }, include: { images: true } });
  if (!listing) return;
  await db.listing.delete({ where: { id: listing.id } });
  for (const i of listing.images) await deletePublicImage(i.url);
  revalidatePath("/supplier/listings");
}

/** Pin a listing to the top of the public profile, or move it up/down in the profile order. */
export async function arrangeListingAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  const id = String(fd.get("listingId"));
  const op = String(fd.get("op"));
  const listings = await db.listing.findMany({ where: { supplierId: supplier.id }, orderBy: [{ pinned: "desc" }, { profileOrder: "asc" }, { createdAt: "asc" }] });
  const i = listings.findIndex((l) => l.id === id);
  if (i < 0) return;
  if (op === "pin" || op === "unpin") {
    await db.listing.update({ where: { id }, data: { pinned: op === "pin" } });
  } else {
    const j = op === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= listings.length) return;
    [listings[i], listings[j]] = [listings[j], listings[i]];
    await db.$transaction(listings.map((l, k) => db.listing.update({ where: { id: l.id }, data: { profileOrder: k } })));
  }
  revalidatePath("/supplier/listings");
  revalidatePath(`/suppliers/${supplier.slug}`);
}

/** Suppliers request a plan; an admin activates it after an offline invoice is paid (no in-app payment processing). */
export async function requestPlanAction(fd: FormData) {
  const { supplier } = await requireSupplier();
  const plan = await db.plan.findFirst({ where: { code: String(fd.get("plan")), active: true } });
  const cycle = fd.get("cycle") === "YEARLY" ? "YEARLY" : "MONTHLY";
  if (!plan) return;
  const free = await db.plan.findUniqueOrThrow({ where: { code: "FREE" } });
  if (plan.code === "FREE") {
    await db.subscription.upsert({
      where: { supplierId: supplier.id },
      create: { supplierId: supplier.id, planId: free.id },
      update: { planId: free.id, currentPeriodEnd: null, requestedPlanId: null, requestedCycle: null, requestedAt: null, status: "ACTIVE" },
    });
    await db.supplier.update({ where: { id: supplier.id }, data: { featured: false } });
  } else {
    await db.subscription.upsert({
      where: { supplierId: supplier.id },
      create: { supplierId: supplier.id, planId: free.id, requestedPlanId: plan.id, requestedCycle: cycle, requestedAt: new Date() },
      update: { requestedPlanId: plan.id, requestedCycle: cycle, requestedAt: new Date() },
    });
  }
  revalidatePath("/supplier/subscription");
}

export async function cancelPlanRequestAction() {
  const { supplier } = await requireSupplier();
  await db.subscription.update({ where: { supplierId: supplier.id }, data: { requestedPlanId: null, requestedCycle: null, requestedAt: null } });
  revalidatePath("/supplier/subscription");
}
