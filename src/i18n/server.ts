import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, isLocale, makeI18n, type Locale } from "./core";

export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : "en";
});

/** Per-request translator for server components, metadata and server actions. */
export const getI18n = cache(async () => makeI18n(await getLocale()));
