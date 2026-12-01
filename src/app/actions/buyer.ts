"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { accountSchema, formToObject, inquirySchema, messageSchema, zodErrors, type ActionState } from "@/lib/validation";
import { publicSupplierWhere } from "@/lib/queries";

export async function toggleFavoriteAction(fd: FormData) {
  const user = await getCurrentUser();
  const supplierId = String(fd.get("supplierId") || "");
  const back = String(fd.get("back") || "/");
  if (!user) redirect(`/login?next=${encodeURIComponent(back)}`);
  if (user.role !== "BUYER") redirect("/forbidden");
  const supplier = await db.supplier.findFirst({ where: { id: supplierId, ...publicSupplierWhere }, select: { id: true } });
  if (!supplier) return;
  const existing = await db.favorite.findUnique({ where: { userId_supplierId: { userId: user.id, supplierId } } });
  if (existing) await db.favorite.delete({ where: { id: existing.id } });
  else await db.favorite.create({ data: { userId: user.id, supplierId } });
  revalidatePath(back);
  revalidatePath("/account/saved");
}

export async function createInquiryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please sign in as a buyer to contact suppliers." };
  if (user.role !== "BUYER") return { message: "Only buyer accounts can contact suppliers." };
  const values = formToObject(fd);
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const supplier = await db.supplier.findFirst({ where: { id: values.supplierId, ...publicSupplierWhere }, select: { id: true } });
  if (!supplier) return { message: "This supplier is not available." };
  let listingId: string | undefined;
  if (values.listingId) {
    const l = await db.listing.findFirst({ where: { id: values.listingId, supplierId: supplier.id, status: "APPROVED" }, select: { id: true } });
    listingId = l?.id;
  }
  const inquiry = await db.inquiry.create({
    data: {
      buyerId: user.id, supplierId: supplier.id, listingId, subject: parsed.data.subject, supplierUnread: true,
      messages: { create: { senderId: user.id, body: parsed.data.body } },
    },
  });
  redirect(`/account/inquiries/${inquiry.id}?sent=1`);
}

/** Reply in an inquiry thread. Works for the buyer who opened it and the supplier who received it. */
export async function replyInquiryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireRole(fd.get("as") === "supplier" ? "SUPPLIER" : "BUYER");
  const values = formToObject(fd);
  const parsed = messageSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const inquiry = await db.inquiry.findUnique({ where: { id: values.inquiryId }, include: { supplier: { select: { ownerId: true } } } });
  if (!inquiry) return { message: "Conversation not found." };
  const isBuyer = inquiry.buyerId === user.id;
  const isSupplier = inquiry.supplier.ownerId === user.id;
  if (!isBuyer && !isSupplier) return { message: "You are not part of this conversation." };
  if (inquiry.status === "CLOSED") return { message: "This conversation is closed." };
  await db.$transaction([
    db.inquiryMessage.create({ data: { inquiryId: inquiry.id, senderId: user.id, body: parsed.data.body } }),
    db.inquiry.update({ where: { id: inquiry.id }, data: { buyerUnread: isSupplier, supplierUnread: isBuyer, updatedAt: new Date() } }),
  ]);
  revalidatePath(isBuyer ? `/account/inquiries/${inquiry.id}` : `/supplier/inquiries/${inquiry.id}`);
  return { ok: true, message: "Message sent." };
}

export async function closeInquiryAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const inquiry = await db.inquiry.findUnique({ where: { id: String(fd.get("inquiryId")) }, include: { supplier: { select: { ownerId: true } } } });
  if (!inquiry || (inquiry.buyerId !== user.id && inquiry.supplier.ownerId !== user.id)) redirect("/forbidden");
  await db.inquiry.update({ where: { id: inquiry.id }, data: { status: inquiry.status === "OPEN" ? "CLOSED" : "OPEN" } });
  revalidatePath(inquiry.buyerId === user.id ? `/account/inquiries/${inquiry.id}` : `/supplier/inquiries/${inquiry.id}`);
}

export async function updateAccountAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const values = formToObject(fd);
  const parsed = accountSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name, phone: parsed.data.phone, company: parsed.data.company ?? null } });
  revalidatePath("/account/profile");
  return { ok: true, message: "Account details saved." };
}
