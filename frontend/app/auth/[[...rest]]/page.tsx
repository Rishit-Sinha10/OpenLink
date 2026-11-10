import type { Metadata } from "next";
import { LoginForm } from "@/component/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to OpenLink to manage API keys and usage.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;

  return <LoginForm next={next} initialError={error} />;
}
