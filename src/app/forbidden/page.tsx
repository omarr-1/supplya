import Link from "next/link";
import { getCurrentUser, dashboardPath } from "@/lib/auth";

export const metadata = { title: "Access denied", robots: { index: false } };

export default async function Forbidden() {
  const user = await getCurrentUser();
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">403</p>
      <h1 className="mt-2 text-3xl font-semibold">You don&apos;t have access to this page</h1>
      <p className="mt-3 text-ink-600">{user ? `You're signed in as a ${user.role.toLowerCase()}.` : "Sign in with an account that has access."}</p>
      <div className="mt-8 flex justify-center gap-3">
        {user ? <Link href={dashboardPath(user.role)} className="btn-dark">Go to your dashboard</Link> : <Link href="/login" className="btn-dark">Sign in</Link>}
        <Link href="/" className="btn-outline">Home</Link>
      </div>
    </div>
  );
}
