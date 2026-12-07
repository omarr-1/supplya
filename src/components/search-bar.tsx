"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";
import { useI18n } from "@/i18n/client";

/** Works without JS too: a GET form; the select switches the target. */
export function SearchBar({ defaultQuery = "", defaultScope = "products" }: { defaultQuery?: string; defaultScope?: "products" | "suppliers" }) {
  const router = useRouter();
  const { t } = useI18n();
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
      <label className="sr-only" htmlFor="search-scope">{t("search.in")}</label>
      <select id="search-scope" value={scope} onChange={(e) => setScope(e.target.value as "products" | "suppliers")} className="border-b border-ink-200 bg-ink-50 px-4 py-3 text-sm font-medium focus:outline-none sm:border-b-0 sm:border-e">
        <option value="products">{t("search.products")}</option>
        <option value="suppliers">{t("search.suppliers")}</option>
      </select>
      <label className="sr-only" htmlFor="search-q">{t("search.label")}</label>
      <input id="search-q" name="q" defaultValue={defaultQuery} placeholder={scope === "products" ? t("search.phProducts") : t("search.phSuppliers")} className="min-w-0 flex-1 px-4 py-3.5 text-[15px] placeholder:text-ink-400 focus:outline-none" />
      <button type="submit" className="flex items-center justify-center gap-2 bg-accent px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent-700">
        <Icon name="search" size={18} /> {t("c.search")}
      </button>
    </form>
  );
}
