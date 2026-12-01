import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create an account", description: "Join Supplya as a buyer or list your factory as a supplier." };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string; next?: string }> }) {
  const { type, next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  const categories = await activeCategories();
  const initial = type === "supplier" ? "SUPPLIER" : "BUYER";
  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Create your account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Join Supplya</h1>
        <p className="mt-2 text-sm text-ink-600">
          Already registered? <Link href="/login" className="link">Sign in</Link>
        </p>
        <RegisterForm initialType={initial} next={next} categories={categories.map((c) => ({ value: c.id, label: c.name }))} />
      </div>
    </div>
  );
}
