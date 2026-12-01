import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How Supplya works",
  description: "Supplya makes Egyptian manufacturing discoverable. Buyers and suppliers connect and negotiate directly; Supplya takes no commission and processes no order payments.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl py-14">
      <p className="eyebrow">About</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Making Egyptian manufacturing discoverable, accessible and digitally connected.</h1>
      <div className="mt-10 space-y-8 leading-relaxed text-ink-700">
        <section>
          <h2 className="text-lg font-semibold text-ink-900">What Supplya is</h2>
          <p className="mt-2">A directory and lead-generation platform for Egyptian factories, manufacturers, wholesalers and industrial service providers. Buyers search, compare and send requests for quotation; suppliers reply and negotiate directly.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900">What Supplya is not</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Not a sourcing agency — we don&apos;t buy or sell on anyone&apos;s behalf.</li>
            <li>Not commission-based — suppliers keep 100% of their sales.</li>
            <li>Not a payment intermediary — we never handle payments for orders.</li>
            <li>Not a logistics company — delivery terms are agreed between buyer and supplier.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900">How we earn</h2>
          <p className="mt-2">Suppliers pay flat subscriptions for extra visibility, industry-wide RFQ leads, analytics and featured placements. Sponsored placements are always labelled.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-ink-900">Verification</h2>
          <p className="mt-2">The verified badge means our team has checked the supplier&apos;s commercial registration and facility. It can only be granted by Supplya administrators, and is independent of the plan a supplier pays for.</p>
        </section>
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/suppliers" className="btn-dark">Find suppliers</Link>
        <Link href="/register?type=supplier" className="btn-outline">List your factory</Link>
      </div>
    </div>
  );
}
