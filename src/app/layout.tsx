import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { siteUrl } from "@/lib/constants";
import { getI18n } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";

const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-arabic", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${t("brand")} — ${t("tagline")}`, template: `%s · ${t("brand")}` },
    description: t("meta.description"),
    openGraph: { siteName: t("brand"), type: "website", locale: locale === "ar" ? "ar_EG" : "en_EG" },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/", languages: { en: "/?lang=en", ar: "/?lang=ar" } },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { t, locale, dir } = await getI18n();
  return (
    <html lang={locale} dir={dir} className={`${sans.variable} ${arabic.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <I18nProvider locale={locale}>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2">{t("nav.skip")}</a>
          {process.env.NEXT_PUBLIC_DEMO_NOTICE === "1" && (
            <div className="bg-accent px-4 py-1.5 text-center text-xs font-medium text-white">{t("demo.notice")}</div>
          )}
          <SiteHeader />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
        </I18nProvider>
      </body>
    </html>
  );
}
