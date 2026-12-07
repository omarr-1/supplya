import Link from "next/link";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-semibold">{t("e404.title")}</h1>
      <p className="mt-3 text-ink-600">{t("e404.body")}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/suppliers" className="btn-dark">{t("acc.findSuppliers")}</Link>
        <Link href="/" className="btn-outline">{t("c.home")}</Link>
      </div>
    </div>
  );
}
