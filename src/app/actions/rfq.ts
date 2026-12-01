"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser, requireRole, requireSupplier } from "@/lib/auth";
import { formToObject, rfqResponseSchema, rfqSchema, zodErrors, type ActionState } from "@/lib/validation";
import { isFile, savePrivateFile, UploadError } from "@/lib/uploads";
import { rfqReference } from "@/lib/slug";
import { publicSupplierWhere } from "@/lib/queries";
import { audit } from "@/lib/audit";

const MAX_RECIPIENTS = 25;
const MAX_ATTACHMENTS = 5;

/**
 * Create an RFQ. Routing rules:
 *  - a supplier chosen by the buyer always receives it (direct RFQ, any plan);
 *  - when broadcast is on, approved suppliers in the RFQ's industry whose ACTIVE paid plan
 *    includes category leads also receive it (subscription-gated lead distribution).
 */
export async function createRfqAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Please sign in as a buyer to post an RFQ." };
  if (user.role !== "BUYER") return { message: "Only buyer accounts can post RFQs." };
  const values = formToObject(fd);
  const parsed = rfqSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const d = parsed.data;
  const broadcast = values.broadcast === "on" || !d.targetSupplierId;

  const category = await db.category.findFirst({ where: { id: d.categoryId, active: true } });
  if (!category) return { errors: { categoryId: "Choose a valid category" }, values };

  let target: { id: string } | null = null;
  if (d.targetSupplierId) {
    target = await db.supplier.findFirst({ where: { id: d.targetSupplierId, ...publicSupplierWhere }, select: { id: true } });
    if (!target) return { message: "The selected supplier is not available.", values };
  }
  let listingId: string | undefined;
  if (d.listingId) {
    const l = await db.listing.findFirst({ where: { id: d.listingId, status: "APPROVED" }, select: { id: true } });
    listingId = l?.id;
  }

  const files = fd.getAll("attachments").filter(isFile);
  if (files.length > MAX_ATTACHMENTS) return { errors: { attachments: `Attach at most ${MAX_ATTACHMENTS} files` }, values };
  const saved: Awaited<ReturnType<typeof savePrivateFile>>[] = [];
  try {
    for (const f of files) saved.push(await savePrivateFile(f));
  } catch (e) {
    if (e instanceof UploadError) return { errors: { attachments: e.message }, values };
    throw e;
  }

  const now = new Date();
  const leadSuppliers = broadcast
    ? await db.supplier.findMany({
        where: {
          ...publicSupplierWhere,
          industryId: category.id,
          id: target ? { not: target.id } : undefined,
          subscription: { status: "ACTIVE", plan: { categoryLeads: true }, OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: now } }] },
        },
        orderBy: [{ subscription: { plan: { searchBoost: "desc" } } }, { verified: "desc" }],
        take: MAX_RECIPIENTS,
        select: { id: true },
      })
    : [];

  const rfq = await db.rfq.create({
    data: {
      reference: rfqReference(), buyerId: user.id, categoryId: category.id, targetSupplierId: target?.id, listingId,
      title: d.title, quantity: d.quantity, unit: d.unit, specs: d.specs, deadline: d.deadline, deliveryGovernorate: d.deliveryGovernorate, notes: d.notes,
      contactName: d.contactName, contactEmail: d.contactEmail, contactPhone: d.contactPhone, contactCompany: d.contactCompany,
      attachments: { create: saved.map((s) => ({ url: s.storageKey, filename: s.filename, size: s.size, mimeType: s.mimeType })) },
      recipients: {
        create: [...(target ? [{ supplierId: target.id, direct: true }] : []), ...leadSuppliers.map((s) => ({ supplierId: s.id, direct: false }))],
      },
    },
  });
  redirect(`/account/rfqs/${rfq.id}?created=1`);
}

export async function closeRfqAction(fd: FormData) {
  const user = await requireRole("BUYER");
  const rfq = await db.rfq.findUnique({ where: { id: String(fd.get("rfqId")) } });
  if (!rfq || rfq.buyerId !== user.id) redirect("/forbidden");
  if (rfq.status === "REMOVED") return;
  await db.rfq.update({ where: { id: rfq.id }, data: { status: rfq.status === "OPEN" ? "CLOSED" : "OPEN" } });
  revalidatePath(`/account/rfqs/${rfq.id}`);
}

/** Supplier quote/response to an RFQ they received. One response per supplier, editable while the RFQ is open. */
export async function respondRfqAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supplier } = await requireSupplier();
  const values = formToObject(fd);
  const parsed = rfqResponseSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const rfqId = values.rfqId;
  const recipient = await db.rfqRecipient.findUnique({ where: { rfqId_supplierId: { rfqId, supplierId: supplier.id } }, include: { rfq: true } });
  if (!recipient) return { message: "This RFQ was not sent to your company." };
  if (recipient.rfq.status !== "OPEN") return { message: "This RFQ is no longer open." };
  if (supplier.status !== "APPROVED") return { message: "Your profile must be approved before you can respond." };
  const data = { message: parsed.data.message, unitPrice: parsed.data.unitPrice ?? null, leadTimeDays: parsed.data.leadTimeDays ?? null, validUntil: parsed.data.validUntil ?? null, readByBuyer: false };
  await db.rfqResponse.upsert({
    where: { rfqId_supplierId: { rfqId, supplierId: supplier.id } },
    create: { rfqId, supplierId: supplier.id, ...data },
    update: { ...data, createdAt: new Date() },
  });
  revalidatePath(`/supplier/rfqs/${rfqId}`);
  return { ok: true, message: "Your quote was sent to the buyer." };
}

export async function adminRemoveRfqAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(fd.get("rfqId"));
  const rfq = await db.rfq.findUnique({ where: { id } });
  if (!rfq) return;
  const status = rfq.status === "REMOVED" ? "OPEN" : "REMOVED";
  await db.rfq.update({ where: { id }, data: { status } });
  await audit(admin.id, status === "REMOVED" ? "rfq.remove" : "rfq.restore", "rfq", id);
  revalidatePath("/admin/rfqs");
}
