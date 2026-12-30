import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Inter,
  JetBrains_Mono,
  Lora,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import OgImage from "@/public/og-image.png";
import { AuthProvider } from "@/utils/supabase/auth";
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});
const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://openlink-beta.vercel.app";
const SITE_TITLE = "OpenLink: one gateway for Gemini and Sarvam";
const SITE_DESCRIPTION =
  "An open-source TypeScript gateway for Gemini and Sarvam. Validate requests, enforce per-key limits, and receive normalized responses from one endpoint.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | OpenLink",
  },
  description: SITE_DESCRIPTION,
  applicationName: "OpenLink",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  authors: [
    {
      name: "OpenLink contributors",
      url: "https://github.com/Rishit-Sinha10/OpenLink",
    },
  ],
  keywords: [
    "AI gateway",
    "AI provider gateway",
    "TypeScript",
    "Gemini",
    "Sarvam",
    "AI API",
    "LLM gateway",
    "open source",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "OpenLink",
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OpenLink: one gateway for Gemini and Sarvam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};
// Applies the saved (or system) theme before first paint to avoid a flash.
// Keep the storage key in sync with component/theme.ts.
const themeScript = `(function(){try{var t=localStorage.getItem("openlink.theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${inter.variable} ${jetbrains.variable} ${lora.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Analytics />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
