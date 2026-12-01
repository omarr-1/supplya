import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/supplier", "/account", "/api", "/rfq", "/login", "/register", "/forbidden"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
