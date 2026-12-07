import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { getI18n } from "@/i18n/server";
import { LoginForm } from "./login-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("login.title"), robots: { index: false } };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  const { t } = await getI18n();
  return (
    <div className="container-page grid min-h-[70vh] items-center py-16 lg:grid-cols-2 lg:gap-16">
      <div className="hidden lg:block">
        <p className="eyebrow">{t("brand")}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t("login.welcome")}</h1>
        <p className="mt-4 max-w-md text-ink-600">{t("login.lede")}</p>
      </div>
      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="text-xl font-semibold">{t("login.title")}</h2>
        <p className="mt-1 text-sm text-ink-500">
          {t("login.new")} <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link">{t("login.create")}</Link>
        </p>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
