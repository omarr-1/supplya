"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useI18n } from "@/i18n/client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container-page py-24 text-center">
      <p className="eyebrow">{t("e500.eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-semibold">{t("e500.title")}</h1>
      <p className="mt-3 text-ink-600">{t("e500.body")}</p>
      {error.digest && <p className="mt-1 font-mono text-xs text-ink-500">{t("e500.ref", { n: error.digest })}</p>}
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn-dark">{t("e500.retry")}</button>
        <Link href="/" className="btn-outline">{t("c.home")}</Link>
      </div>
    </div>
  );
}
