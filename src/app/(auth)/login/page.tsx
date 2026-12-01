import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardPath } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  return (
    <div className="container-page grid min-h-[70vh] items-center py-16 lg:grid-cols-2 lg:gap-16">
      <div className="hidden lg:block">
        <p className="eyebrow">Supplya</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Welcome back.</h1>
        <p className="mt-4 max-w-md text-ink-600">Track your RFQs, reply to buyers and manage your factory profile from one place.</p>
      </div>
      <div className="card mx-auto w-full max-w-md p-8">
        <h2 className="text-xl font-semibold">Sign in</h2>
        <p className="mt-1 text-sm text-ink-500">
          New to Supplya? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link">Create an account</Link>
        </p>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
