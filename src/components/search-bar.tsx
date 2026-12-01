"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";

/** Works without JS too: it is a GET form to /products; the select switches the target. */
export function SearchBar({ defaultQuery = "", defaultScope = "products" }: { defaultQuery?: string; defaultScope?: "products" | "suppliers" }) {
  const router = useRouter();
  const [scope, setScope] = useState(defaultScope);
  return (
    <form
      action={`/${scope}`}
      method="get"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
        router.push(`/${scope}${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      }}
      className="flex w-full flex-col overflow-hidden rounded-md border border-ink-300 bg-white text-ink-900 sm:flex-row"
    >
      <label className="sr-only" htmlFor="search-scope">Search in</label>
      <select id="search-scope" value={scope} onChange={(e) => setScope(e.target.value as "products" | "suppliers")} className="border-b border-ink-200 bg-ink-50 px-4 py-3 text-sm font-medium focus:outline-none sm:border-b-0 sm:border-r">
        <option value="products">Products</option>
        <option value="suppliers">Suppliers</option>
      </select>
      <label className="sr-only" htmlFor="search-q">Search</label>
      <input id="search-q" name="q" defaultValue={defaultQuery} placeholder={scope === "products" ? "What are you sourcing? e.g. corrugated cartons" : "Company name, product or city"} className="min-w-0 flex-1 px-4 py-3.5 text-[15px] placeholder:text-ink-400 focus:outline-none" />
      <button type="submit" className="flex items-center justify-center gap-2 bg-signal px-6 py-3.5 text-sm font-semibold text-white hover:bg-signal-700">
        <Icon name="search" size={18} /> Search
      </button>
    </form>
  );
}
