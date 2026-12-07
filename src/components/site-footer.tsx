import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { Wordmark } from "./site-header";

export async function SiteFooter() {
  const { t } = await getI18n();
  const cols: [string, [string, string][]][] = [
    [t("footer.buyers"), [["/suppliers", t("footer.findSuppliers")], ["/products", t("footer.browseProducts")], ["/rfq/new", t("footer.postRfq")], ["/register", t("footer.createBuyer")]]],
    [t("footer.manufacturers"), [["/register?type=supplier", t("nav.listFactory")], ["/pricing", t("footer.plans")], ["/supplier", t("nav.supplierDash")]]],
    [t("footer.experts"), [["/experts", t("footer.hireExpert")], ["/experts/request", t("home.exp.cta2")], ["/register?type=expert", t("footer.becomeExpert")]]],
    [t("footer.rafid"), [["/about", t("footer.howItWorks")], ["/categories", t("nav.industries")], ["/sitemap.xml", t("footer.sitemap")]]],
  ];
  return (
    <footer className="mt-24 border-t border-ink-800 bg-ink-900 text-ink-300">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Wordmark dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">{t("footer.about")}</p>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <p className="eyebrow mb-3 text-ink-500">{title}</p>
            <ul className="space-y-2 text-sm">
              {links.map(([href, label]) => <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-800">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-500 sm:flex-row sm:justify-between">
          <p>{t("footer.copy", { n: new Date().getFullYear() })}</p>
          <p>{t("footer.disclaimer")}</p>
        </div>
      </div>
    </footer>
  );
}
