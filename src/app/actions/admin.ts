"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { applyProfileUpdate } from "@/lib/supplier-profile";
import { categorySchema, formToObject, zodErrors, type ActionState } from "@/lib/validation";
import { slugify } from "@/lib/slug";

function str(fd: FormData, k: string) {
  return String(fd.get(k) ?? "").trim();
}

function back(fd: FormData, fallback: string) {
  const b = str(fd, "back");
  return b.startsWith("/admin") ? b : fallback;
}

// ---------- Suppliers ----------

export async function setSupplierStatusAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "supplierId");
  const status = str(fd, "status");
  if (!["APPROVED", "REJECTED", "SUSPENDED", "PENDING"].includes(status)) return;
  const note = str(fd, "note").slice(0, 300) || null;
  const s = await db.supplier.update({ where: { id }, data: { status, statusNote: status === "APPROVED" ? null : note } });
  await audit(admin.id, `supplier.${status.toLowerCase()}`, "supplier", id, note ?? undefined);
  revalidatePath("/admin/suppliers");
  revalidatePath(`/suppliers/${s.slug}`);
  redirect(back(fd, `/admin/suppliers/${id}`));
}

/** Only admins can verify suppliers. */
export async function toggleVerifiedAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "supplierId");
  const s = await db.supplier.findUniqueOrThrow({ where: { id } });
  const verified = !s.verified;
  await db.supplier.update({ where: { id }, data: { verified, verifiedAt: verified ? new Date() : null } });
  await audit(admin.id, verified ? "supplier.verify" : "supplier.unverify", "supplier", id);
  revalidatePath(`/suppliers/${s.slug}`);
  redirect(back(fd, `/admin/suppliers/${id}`));
}

/** Featured placement is sold to Premium members; it only shows while their plan allows it. */
export async function setFeaturedAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "supplierId");
  const days = Number(str(fd, "days"));
  const s = await db.supplier.findUniqueOrThrow({ where: { id }, include: { subscription: { include: { plan: true } } } });
  if (days > 0) {
    const sub = s.subscription;
    const eligible = sub && sub.status === "ACTIVE" && sub.plan.featuredEligible && (!sub.currentPeriodEnd || sub.currentPeriodEnd > new Date());
    if (!eligible) redirect(`${back(fd, `/admin/suppliers/${id}`)}?error=featured`);
    await db.supplier.update({ where: { id }, data: { featured: true, featuredUntil: new Date(Date.now() + Math.min(days, 366) * 86400000) } });
    await audit(admin.id, "supplier.feature", "supplier", id, `${days} days`);
  } else {
    await db.supplier.update({ where: { id }, data: { featured: false, featuredUntil: null } });
    await audit(admin.id, "supplier.unfeature", "supplier", id);
  }
  revalidatePath("/");
  redirect(back(fd, `/admin/suppliers/${id}`));
}

export async function adminUpdateSupplierAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireRole("ADMIN");
  const supplier = await db.supplier.findUnique({ where: { id: str(fd, "supplierId") } });
  if (!supplier) return { message: "msg.notFound" };
  const res = await applyProfileUpdate(supplier, fd, { byAdmin: true });
  if (res?.ok) {
    await audit(admin.id, "supplier.edit", "supplier", supplier.id);
    revalidatePath(`/admin/suppliers/${supplier.id}`);
  }
  return res;
}

// ---------- Listings ----------

export async function moderateListingAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "listingId");
  const decision = str(fd, "decision");
  const note = str(fd, "note").slice(0, 300) || null;
  if (decision === "APPROVED") {
    await db.listing.update({ where: { id }, data: { status: "APPROVED", approvedAt: new Date(), moderationNote: null } });
  } else if (decision === "REJECTED") {
    await db.listing.update({ where: { id }, data: { status: "REJECTED", moderationNote: note ?? "Does not meet listing guidelines", featured: false } });
  } else return;
  await audit(admin.id, `listing.${decision.toLowerCase()}`, "listing", id, note ?? undefined);
  revalidatePath("/admin/listings");
  revalidatePath("/products");
  redirect(back(fd, "/admin/listings"));
}

export async function toggleListingFeaturedAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "listingId");
  const l = await db.listing.findUniqueOrThrow({ where: { id } });
  await db.listing.update({ where: { id }, data: { featured: !l.featured } });
  await audit(admin.id, l.featured ? "listing.unfeature" : "listing.feature", "listing", id);
  redirect(back(fd, "/admin/listings"));
}

// ---------- Users ----------

export async function setUserStatusAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "userId");
  if (id === admin.id) redirect("/admin/users?error=self");
  const u = await db.user.findUniqueOrThrow({ where: { id } });
  const status = u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
  await db.user.update({ where: { id }, data: { status } });
  await audit(admin.id, status === "SUSPENDED" ? "user.suspend" : "user.activate", "user", id);
  revalidatePath("/admin/users");
  redirect(back(fd, "/admin/users"));
}

// ---------- Categories ----------

export async function saveCategoryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireRole("ADMIN");
  const values = formToObject(fd);
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const id = values.categoryId;
  const slug = slugify(parsed.data.name);
  const clash = await db.category.findFirst({ where: { slug, id: id ? { not: id } : undefined } });
  if (clash) return { errors: { name: "err.invalidChoice" }, values };
  const d = parsed.data;
  if (id) {
    // Slug stays stable on rename so existing URLs keep working.
    await db.category.update({ where: { id }, data: { name: d.name, nameAr: d.nameAr ?? null, description: d.description ?? null, descriptionAr: d.descriptionAr ?? null, icon: d.icon, sortOrder: d.sortOrder } });
    await audit(admin.id, "category.update", "category", id);
  } else {
    const c = await db.category.create({ data: { name: d.name, nameAr: d.nameAr ?? null, description: d.description ?? null, descriptionAr: d.descriptionAr ?? null, icon: d.icon, sortOrder: d.sortOrder, slug } });
    await audit(admin.id, "category.create", "category", c.id);
  }
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { ok: true, message: id ? "msg.categoryUpdated" : "msg.categoryCreated" };
}

export async function toggleCategoryAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "categoryId");
  const c = await db.category.findUniqueOrThrow({ where: { id } });
  await db.category.update({ where: { id }, data: { active: !c.active } });
  await audit(admin.id, c.active ? "category.deactivate" : "category.activate", "category", id);
  revalidatePath("/admin/categories");
}

export async function deleteCategoryAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "categoryId");
  const used = await db.category.findUniqueOrThrow({ where: { id }, include: { _count: { select: { suppliers: true, listings: true, rfqs: true } } } });
  if (used._count.suppliers + used._count.listings + used._count.rfqs > 0) redirect("/admin/categories?error=inuse");
  await db.category.delete({ where: { id } });
  await audit(admin.id, "category.delete", "category", id, used.name);
  revalidatePath("/admin/categories");
}

// ---------- Subscriptions ----------

function periodEnd(cycle: string, from = new Date()) {
  const d = new Date(from);
  if (cycle === "YEARLY") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

/** Activate a supplier's requested plan once their invoice is paid (payment happens outside Supplya). */
export async function activateRequestedPlanAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "subscriptionId");
  const sub = await db.subscription.findUniqueOrThrow({ where: { id }, include: { requestedPlan: true } });
  if (!sub.requestedPlanId || !sub.requestedPlan) return;
  const cycle = sub.requestedCycle ?? "MONTHLY";
  await db.subscription.update({
    where: { id },
    data: { planId: sub.requestedPlanId, billingCycle: cycle, status: "ACTIVE", currentPeriodEnd: periodEnd(cycle), requestedPlanId: null, requestedCycle: null, requestedAt: null },
  });
  await audit(admin.id, "subscription.activate", "subscription", id, `${sub.requestedPlan.code} ${cycle}`);
  revalidatePath("/admin/subscriptions");
}

export async function declinePlanRequestAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "subscriptionId");
  await db.subscription.update({ where: { id }, data: { requestedPlanId: null, requestedCycle: null, requestedAt: null } });
  await audit(admin.id, "subscription.decline", "subscription", id);
  revalidatePath("/admin/subscriptions");
}

export async function setPlanAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = str(fd, "subscriptionId");
  const plan = await db.plan.findUnique({ where: { code: str(fd, "plan") } });
  if (!plan) return;
  const cycle = str(fd, "cycle") === "YEARLY" ? "YEARLY" : "MONTHLY";
  const sub = await db.subscription.update({
    where: { id },
    data: { planId: plan.id, billingCycle: cycle, status: "ACTIVE", currentPeriodEnd: plan.code === "FREE" ? null : periodEnd(cycle) },
  });
  if (!plan.featuredEligible) await db.supplier.update({ where: { id: sub.supplierId }, data: { featured: false } });
  await audit(admin.id, "subscription.set", "subscription", id, `${plan.code} ${cycle}`);
  revalidatePath("/admin/subscriptions");
}
