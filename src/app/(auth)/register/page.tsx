import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { activeCategories } from "@/lib/queries";
import { getI18n } from "@/i18n/server";
import { RegisterForm } from "./register-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("reg.metaTitle"), description: t("reg.supplierB") };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string; next?: string }> }) {
  const { type, next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  const [categories, { t, L }] = await Promise.all([activeCategories(), getI18n()]);
  const initial = type === "supplier" ? "SUPPLIER" : type === "expert" ? "EXPERT" : "BUYER";
  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">{t("reg.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("reg.title")}</h1>
        <p className="mt-2 text-sm text-ink-600">{t("reg.already")} <Link href="/login" className="link">{t("nav.signIn")}</Link></p>
        <RegisterForm initialType={initial} next={next} categories={categories.map((c) => ({ value: c.id, label: L(c, "name") }))} />
      </div>
    </div>
  );
}
