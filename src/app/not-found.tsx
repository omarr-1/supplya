import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-ink-600">The page may have moved, or the listing is no longer public.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/suppliers" className="btn-dark">Find suppliers</Link>
        <Link href="/" className="btn-outline">Home</Link>
      </div>
    </div>
  );
}
