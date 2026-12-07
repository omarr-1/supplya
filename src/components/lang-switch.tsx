"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useI18n } from "@/i18n/client";
import { Icon } from "./icons";

/** Stores the choice in a cookie (1 year) and re-renders the current page in the other language. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = locale === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      lang={next}
      aria-label={t("lang.switchAria")}
      disabled={pending}
      onClick={() => {
        document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      className={`btn-ghost btn-sm ${className}`}
    >
      <Icon name="globe" size={15} /> {t("lang.switchTo")}
    </button>
  );
}
