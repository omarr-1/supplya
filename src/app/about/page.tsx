import type { Metadata } from "next";
import Link from "next/link";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("about.metaTitle"), description: t("about.whatB"), alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const { t } = await getI18n();
  const block = (title: string, body: React.ReactNode) => (
    <section>
      <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
      <div className="mt-2">{body}</div>
    </section>
  );
  return (
    <div className="container-page max-w-3xl py-14">
      <p className="eyebrow">{t("about.eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t("about.title")}</h1>
      <div className="mt-10 space-y-8 leading-relaxed text-ink-700">
        {block(t("about.whatT"), <p>{t("about.whatB")}</p>)}
        {block(t("about.notT"), (
          <ul className="list-disc space-y-1 ps-5">
            <li>{t("about.not1")}</li><li>{t("about.not2")}</li><li>{t("about.not3")}</li><li>{t("about.not4")}</li>
          </ul>
        ))}
        {block(t("about.expT"), <p>{t("about.expB")}</p>)}
        {block(t("about.earnT"), <p>{t("about.earnB")}</p>)}
        {block(t("about.verT"), <p>{t("about.verB")}</p>)}
      </div>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/suppliers" className="btn-dark">{t("about.cta1")}</Link>
        <Link href="/register?type=supplier" className="btn-outline">{t("about.cta2")}</Link>
        <Link href="/experts" className="btn-outline">{t("nav.experts")}</Link>
      </div>
    </div>
  );
}
