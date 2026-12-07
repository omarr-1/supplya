import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";

// Coarse, fast gate on role-protected areas. Every page and action re-checks
// the user against the database (see src/lib/auth.ts), so this is defence in depth.
const AREAS: { prefix: string; role: "BUYER" | "SUPPLIER" | "EXPERT" | "ADMIN" }[] = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/supplier", role: "SUPPLIER" },
  { prefix: "/expert", role: "EXPERT" },
  { prefix: "/account", role: "BUYER" },
];

export async function middleware(req: NextRequest) {
  const { pathname, search, searchParams } = req.nextUrl;

  // ?lang=en|ar (used by shared links and hreflang alternates) stores the choice and drops the parameter.
  const lang = searchParams.get("lang");
  if (lang === "en" || lang === "ar") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("lang");
    const res = NextResponse.redirect(url);
    res.cookies.set("lang", lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  }

  const area = AREAS.find((a) => pathname === a.prefix || pathname.startsWith(`${a.prefix}/`));
  if (!area) return NextResponse.next();
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (session.role !== area.role) {
    const url = req.nextUrl.clone();
    url.pathname = "/forbidden";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|media/|api/|favicon|robots.txt|sitemap.xml).*)"] };
