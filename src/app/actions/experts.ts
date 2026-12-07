"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { expertRequestsPath, getCurrentUser, requireExpert, requireRole } from "@/lib/auth";
import { expertProfileSchema, expertRequestSchema, formToObject, messageSchema, zodErrors, type ActionState } from "@/lib/validation";
import { deletePublicImage, isFile, saveImage, UploadError } from "@/lib/uploads";
import { publicExpertWhere } from "@/lib/queries";
import { rfqReference } from "@/lib/slug";
import { audit } from "@/lib/audit";

function revalidateRequest(id: string) {
  revalidatePath(`/expert/requests/${id}`);
  revalidatePath(`/account/expert-help/${id}`);
  revalidatePath(`/supplier/expert-help/${id}`);
  revalidatePath("/admin/expert-requests");
}

// ---------- Expert profile ----------

export async function updateExpertProfileAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const { expert } = await requireExpert();
  const values = formToObject(fd);
  const specialties = fd.getAll("specialties").map(String);
  const languages = fd.getAll("languages").map(String);
  const parsed = expertProfileSchema.safeParse({ ...values, specialties, languages, freeConsultation: values.freeConsultation === "on" });
  const valuesOut = { ...values, specialties: specialties.join(","), languages: languages.join(",") };
  if (!parsed.success) return { errors: zodErrors(parsed.error), values: valuesOut, message: "msg.fixFields" };
  const d = parsed.data;

  let avatarUrl: string | undefined;
  const file = fd.get("avatar");
  if (isFile(file)) {
    try {
      avatarUrl = await saveImage("avatars", file);
    } catch (e) {
      if (e instanceof UploadError) return { errors: { avatar: e.message }, values: valuesOut, message: e.message };
      throw e;
    }
  }
  const removeAvatar = values.removeAvatar === "on";
  const resubmit = expert.status === "REJECTED";
  await db.expert.update({
    where: { id: expert.id },
    data: {
      name: d.name, headline: d.headline, headlineAr: d.headlineAr ?? null, bio: d.bio, bioAr: d.bioAr ?? null,
      specialties: d.specialties.join(","), industries: d.industries, languages: d.languages.join(","), governorate: d.governorate, city: d.city ?? null,
      yearsExperience: d.yearsExperience ?? null, rateType: d.rateType, rateMin: d.rateMin ?? null, rateMax: d.rateMax ?? null, freeConsultation: d.freeConsultation,
      linkedinUrl: d.linkedinUrl ?? null, website: d.website ?? null, phone: d.phone ?? null, email: d.email ?? null,
      ...(avatarUrl ? { avatarUrl } : removeAvatar ? { avatarUrl: null } : {}),
      ...(resubmit ? { status: "PENDING", statusNote: null } : {}),
    },
  });
  if (avatarUrl || removeAvatar) await deletePublicImage(expert.avatarUrl);
  revalidatePath("/expert/profile");
  revalidatePath(`/experts/${expert.slug}`);
  return { ok: true, message: resubmit ? "msg.profileResubmitted" : "msg.profileSaved" };
}

// ---------- Requests (buyers and suppliers) ----------

/**
 * Create a help request. With expertId it goes straight to that expert;
 * without it, it waits in the admin queue until an admin assigns an expert.
 */
export async function createExpertRequestAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { message: "msg.signInRequest" };
  if (user.role !== "BUYER" && user.role !== "SUPPLIER") return { message: "msg.requestersOnly" };
  const values = formToObject(fd);
  const parsed = expertRequestSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values, message: "msg.fixFields" };
  const d = parsed.data;
  let expertId: string | null = null;
  if (d.expertId) {
    const ex = await db.expert.findFirst({ where: { id: d.expertId, ...publicExpertWhere }, select: { id: true } });
    if (!ex) return { message: "msg.expertUnavailable", values };
    expertId = ex.id;
  }
  const req = await db.expertRequest.create({
    data: {
      reference: rfqReference().replace("RFQ", "EXP"), requesterId: user.id, expertId, area: d.area, title: d.title, description: d.description,
      businessName: d.businessName, requesterType: user.role, companySize: d.companySize, budget: d.budget, urgency: d.urgency, preferredLanguage: d.preferredLanguage,
      contactName: d.contactName, contactEmail: d.contactEmail, contactPhone: d.contactPhone, status: "NEW", expertUnread: !!expertId,
    },
  });
  revalidatePath("/admin/expert-requests");
  redirect(`${expertRequestsPath(user.role)}/${req.id}?sent=1`);
}

export async function cancelExpertRequestAction(fd: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const req = await db.expertRequest.findUnique({ where: { id: String(fd.get("requestId")) } });
  if (!req || req.requesterId !== user.id) redirect("/forbidden");
  if (req.status !== "NEW" && req.status !== "ACCEPTED") return;
  await db.expertRequest.update({ where: { id: req.id }, data: { status: "CANCELLED", closedAt: new Date(), expertUnread: !!req.expertId } });
  revalidateRequest(req.id);
}

// ---------- Expert side ----------

export async function expertRespondAction(fd: FormData) {
  const { expert } = await requireExpert();
  const req = await db.expertRequest.findUnique({ where: { id: String(fd.get("requestId")) } });
  if (!req || req.expertId !== expert.id) redirect("/forbidden");
  const op = String(fd.get("op"));
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  if (op === "accept" && req.status === "NEW") {
    if (expert.status !== "APPROVED") return;
    await db.expertRequest.update({ where: { id: req.id }, data: { status: "ACCEPTED", acceptedAt: new Date(), requesterUnread: true, expertUnread: false } });
  } else if (op === "decline" && req.status === "NEW") {
    if (req.routedAt) {
      // An admin-assigned request goes back to the routing queue.
      await db.expertRequest.update({ where: { id: req.id }, data: { expertId: null, routedAt: null, declineNote: note, expertUnread: false } });
    } else {
      await db.expertRequest.update({ where: { id: req.id }, data: { status: "DECLINED", declineNote: note, closedAt: new Date(), requesterUnread: true, expertUnread: false } });
    }
  } else if (op === "complete" && req.status === "ACCEPTED") {
    await db.expertRequest.update({ where: { id: req.id }, data: { status: "COMPLETED", closedAt: new Date(), requesterUnread: true } });
  } else return;
  revalidateRequest(req.id);
  revalidatePath("/expert/requests");
  if (op === "decline" && req.routedAt) redirect("/expert/requests");
}

/** Messages between the requester and the assigned expert, once the expert has accepted. */
export async function expertMessageAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { message: "msg.notAllowed" };
  const values = formToObject(fd);
  const parsed = messageSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const req = await db.expertRequest.findUnique({ where: { id: values.requestId }, include: { expert: { select: { ownerId: true } } } });
  if (!req) return { message: "msg.notFound" };
  const isRequester = req.requesterId === user.id;
  const isExpert = !!req.expert && req.expert.ownerId === user.id;
  if (!isRequester && !isExpert) return { message: "msg.notAllowed" };
  if (req.status !== "ACCEPTED") return { message: "msg.requestClosed" };
  await db.$transaction([
    db.expertMessage.create({ data: { requestId: req.id, senderId: user.id, body: parsed.data.body } }),
    db.expertRequest.update({ where: { id: req.id }, data: { requesterUnread: isExpert, expertUnread: isRequester, updatedAt: new Date() } }),
  ]);
  revalidateRequest(req.id);
  return { ok: true, message: "msg.messageSent" };
}

// ---------- Admin ----------

export async function setExpertStatusAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(fd.get("expertId"));
  const status = String(fd.get("status"));
  if (!["APPROVED", "REJECTED", "SUSPENDED", "PENDING"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  const ex = await db.expert.update({ where: { id }, data: { status, statusNote: status === "APPROVED" ? null : note } });
  await audit(admin.id, `expert.${status.toLowerCase()}`, "expert", id, note ?? undefined);
  revalidatePath("/admin/experts");
  revalidatePath(`/experts/${ex.slug}`);
  revalidatePath("/experts");
}

export async function toggleExpertVerifiedAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const id = String(fd.get("expertId"));
  const ex = await db.expert.findUniqueOrThrow({ where: { id } });
  const verified = !ex.verified;
  await db.expert.update({ where: { id }, data: { verified, verifiedAt: verified ? new Date() : null } });
  await audit(admin.id, verified ? "expert.verify" : "expert.unverify", "expert", id);
  revalidatePath("/admin/experts");
  revalidatePath(`/experts/${ex.slug}`);
}

/** Route a general request (or one an expert declined) to an approved expert. */
export async function assignExpertRequestAction(fd: FormData) {
  const admin = await requireRole("ADMIN");
  const req = await db.expertRequest.findUnique({ where: { id: String(fd.get("requestId")) } });
  const ex = await db.expert.findFirst({ where: { id: String(fd.get("expertId")), ...publicExpertWhere } });
  if (!req || !ex || req.status !== "NEW" || req.expertId) return;
  await db.expertRequest.update({ where: { id: req.id }, data: { expertId: ex.id, routedAt: new Date(), expertUnread: true, requesterUnread: true } });
  await audit(admin.id, "expertRequest.assign", "expertRequest", req.id, ex.name);
  revalidateRequest(req.id);
}
