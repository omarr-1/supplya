"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, dashboardPath, destroySession, hashPassword, safeNext, verifyPassword } from "@/lib/auth";
import { formToObject, loginSchema, registerSchema, zodErrors, type ActionState } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";

// Simple in-memory throttle for login attempts (per email). Use a shared store (e.g. Redis) when running multiple instances.
const attempts = new Map<string, { count: number; until: number }>();

export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const values = formToObject(fd);
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { errors: zodErrors(parsed.error), values: { email: values.email ?? "" } };
  const { email, password } = parsed.data;

  const a = attempts.get(email);
  if (a && a.count >= 5 && a.until > Date.now()) return { message: "msg.tooMany", values: { email } };

  const user = await db.user.findUnique({ where: { email } });
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !ok) {
    const cur = attempts.get(email);
    attempts.set(email, { count: (cur && cur.until > Date.now() ? cur.count : 0) + 1, until: Date.now() + 10 * 60 * 1000 });
    return { message: "msg.loginFailed", values: { email } };
  }
  if (user.status !== "ACTIVE") return { message: "msg.suspended", values: { email } };
  attempts.delete(email);

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession({ uid: user.id, role: user.role as "BUYER" | "SUPPLIER" | "EXPERT" | "ADMIN" });
  redirect(safeNext(String(fd.get("next") || ""), dashboardPath(user.role)));
}

export async function registerAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const values = formToObject(fd);
  delete values.password;
  const parsed = registerSchema.safeParse(formToObject(fd));
  if (!parsed.success) return { errors: zodErrors(parsed.error), values };
  const d = parsed.data;

  const exists = await db.user.findUnique({ where: { email: d.email } });
  if (exists) return { errors: { email: "err.emailTaken" }, values };

  if (d.accountType === "SUPPLIER") {
    const industry = await db.category.findFirst({ where: { id: d.industryId!, active: true } });
    if (!industry) return { errors: { industryId: "err.invalidChoice" }, values };
  }

  const passwordHash = await hashPassword(d.password);
  const user = await db.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: { email: d.email, name: d.name, phone: d.phone, company: d.accountType === "SUPPLIER" ? d.companyName : d.company, passwordHash, role: d.accountType },
    });
    if (d.accountType === "SUPPLIER") {
      const free = await tx.plan.findUniqueOrThrow({ where: { code: "FREE" } });
      const s = await tx.supplier.create({
        data: {
          ownerId: u.id, slug: uniqueSlug(d.companyName!), name: d.companyName!, industryId: d.industryId!, governorate: d.governorate!, supplierType: d.supplierType!,
          phone: d.phone, email: d.email, status: "PENDING",
        },
      });
      await tx.subscription.create({ data: { supplierId: s.id, planId: free.id, status: "ACTIVE" } });
    }
    if (d.accountType === "EXPERT") {
      await tx.expert.create({
        data: { ownerId: u.id, slug: uniqueSlug(d.name), name: d.name, headline: d.headline!, specialties: d.area!, governorate: d.governorate!, phone: d.phone, email: d.email, status: "PENDING" },
      });
    }
    return u;
  });

  await createSession({ uid: user.id, role: user.role as "BUYER" | "SUPPLIER" | "EXPERT" });
  if (d.accountType === "SUPPLIER") redirect("/supplier/profile?welcome=1");
  if (d.accountType === "EXPERT") redirect("/expert/profile?welcome=1");
  redirect(safeNext(String(fd.get("next") || ""), "/account"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
