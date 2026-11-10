import type { MetadataRoute } from "next";
import { DOC_PAGES } from "@/app/docs/index";

const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL ?? "https://openlink-beta.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...DOC_PAGES.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: page.path === "/docs" ? 0.8 : 0.6,
    })),
  ];
}
