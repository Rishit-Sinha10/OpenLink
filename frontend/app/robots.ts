import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://openlink-beta.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/dashboard/", "/auth", "/auth/", "/magic-email"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
