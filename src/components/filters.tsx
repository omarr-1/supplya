import Link from "next/link";
import { getI18n } from "@/i18n/server";

type Option = { value: string; label: string };

/**
 * Server-rendered GET filter form: works without JavaScript and keeps every
 * filter in the URL so results are shareable and crawlable.
 */
export async function FilterPanel({ action, values, groups, keepQuery = true }: {
  action: string; values: Record<string, string | undefined>; keepQuery?: boolean;
  groups: { name: string; label: string; options: Option[]; kind?: "select" | "check" }[];
}) {
  const { t } = await getI18n();
  const active = groups.some((g) => values[g.name]);
  return (
    <form action={action} method="get" className="space-y-5">
      {keepQuery && values.q && <input type="hidden" name="q" value={values.q} />}
      {values.sort && <input type="hidden" name="sort" value={values.sort} />}
      {groups.map((g) =>
        g.kind === "check" ? (
          <label key={g.name} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={g.name} value={g.options[0].value} defaultChecked={values[g.name] === g.options[0].value} className="check" />
            {g.options[0].label}
          </label>
        ) : (
          <div key={g.name}>
            <label htmlFor={`flt-${g.name}`} className="label">{g.label}</label>
            <select id={`flt-${g.name}`} name={g.name} defaultValue={values[g.name] ?? ""} className="input">
              <option value="">{t("c.any")}</option>
              {g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        ),
      )}
      <div className="flex gap-2">
        <button type="submit" className="btn-dark btn-sm flex-1">{t("c.applyFilters")}</button>
        {active && <Link href={`${action}${values.q ? `?q=${encodeURIComponent(values.q)}` : ""}`} className="btn-outline btn-sm">{t("c.clear")}</Link>}
      </div>
    </form>
  );
}

export async function SortLinks({ base, params, current, options }: { base: string; params: Record<string, string | undefined>; current?: string; options: Option[] }) {
  const { t } = await getI18n();
  return (
    <div className="flex flex-wrap items-center gap-1 text-sm">
      <span className="me-1 text-ink-500">{t("c.sort")}</span>
      {options.map((o) => {
        const p = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) if (v && k !== "sort" && k !== "page") p.set(k, v);
        if (o.value) p.set("sort", o.value);
        const isActive = (current || "") === o.value;
        return (
          <Link key={o.value} href={`${base}${p.size ? `?${p}` : ""}`} className={`rounded-[4px] px-2 py-1 ${isActive ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-ink-100"}`}>
            {o.label}
          </Link>
        );
      })}
    </div>
  );
}

export function buildHref(base: string, params: Record<string, string | undefined>, overrides: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...params, ...overrides })) if (v) p.set(k, v);
  return `${base}${p.size ? `?${p}` : ""}`;
}
