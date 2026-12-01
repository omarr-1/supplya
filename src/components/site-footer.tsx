import Link from "next/link";
import { Wordmark } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink-800 bg-ink-900 text-ink-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
            The industrial marketplace for Egypt. Buyers and manufacturers connect and negotiate directly. Supplya takes no commission and handles no order payments.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-3 text-ink-500">Buyers</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/suppliers" className="hover:text-white">Find suppliers</Link></li>
            <li><Link href="/products" className="hover:text-white">Browse products</Link></li>
            <li><Link href="/rfq/new" className="hover:text-white">Post a request for quotation</Link></li>
            <li><Link href="/register" className="hover:text-white">Create a buyer account</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3 text-ink-500">Manufacturers</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/register?type=supplier" className="hover:text-white">List your factory</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Plans and pricing</Link></li>
            <li><Link href="/supplier" className="hover:text-white">Supplier dashboard</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3 text-ink-500">Supplya</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">How Supplya works</Link></li>
            <li><Link href="/categories" className="hover:text-white">Industries</Link></li>
            <li><Link href="/sitemap.xml" className="hover:text-white">Sitemap</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-800">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-500 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Supplya. Made for Egyptian industry.</p>
          <p>Supplya is a discovery platform, not a party to any transaction between buyers and suppliers.</p>
        </div>
      </div>
    </footer>
  );
}
