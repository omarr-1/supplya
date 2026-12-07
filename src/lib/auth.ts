import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "./session-token";

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 11);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(payload: SessionPayload) {
  const token = await signSession(payload);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https"),
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** Current user, re-validated against the database on every request (role/suspension changes apply immediately). */
export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await db.user.findUnique({
    where: { id: session.uid },
    select: {
      id: true, email: true, name: true, role: true, status: true, phone: true, company: true,
      supplier: { select: { id: true, slug: true, name: true, status: true } },
      expert: { select: { id: true, slug: true, name: true, status: true } },
    },
  });
  if (!user || user.status !== "ACTIVE") return null;
  return user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(next?: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return user;
}

export async function requireRole(role: "BUYER" | "SUPPLIER" | "EXPERT" | "ADMIN", next?: string) {
  const user = await requireUser(next);
  if (user.role !== role) redirect("/forbidden");
  return user;
}

/** For suppliers: the user plus their supplier record, subscription and plan. */
export async function requireSupplier() {
  const user = await requireRole("SUPPLIER", "/supplier");
  const supplier = await db.supplier.findUnique({
    where: { ownerId: user.id },
    include: { subscription: { include: { plan: true, requestedPlan: true } }, industry: true },
  });
  if (!supplier) redirect("/forbidden");
  return { user, supplier };
}

/** For experts: the user plus their expert record. */
export async function requireExpert() {
  const user = await requireRole("EXPERT", "/expert");
  const expert = await db.expert.findUnique({ where: { ownerId: user.id } });
  if (!expert) redirect("/forbidden");
  return { user, expert };
}

/** Buyers and suppliers can ask experts for help. */
export async function requireRequester(next?: string) {
  const user = await requireUser(next);
  if (user.role !== "BUYER" && user.role !== "SUPPLIER") redirect("/forbidden");
  return user;
}

export function dashboardPath(role: string) {
  return role === "ADMIN" ? "/admin" : role === "SUPPLIER" ? "/supplier" : role === "EXPERT" ? "/expert" : "/account";
}

/** Where a requester tracks their expert help requests. */
export function expertRequestsPath(role: string) {
  return role === "SUPPLIER" ? "/supplier/expert-help" : "/account/expert-help";
}

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null | undefined, fallback: string) {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) return next;
  return fallback;
}
