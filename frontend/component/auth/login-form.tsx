"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Mail } from "lucide-react";
import { GoogleSignInButton } from "@/component/ui/google-button";
import { GithubSignInButton } from "@/component/ui/github-button";
import { createClient } from "@/utils/supabase/client";
import { safeRedirectPath } from "@/utils/supabase/safe-redirect";

export function LoginForm({
  next,
  initialError,
}: {
  next?: string;
  initialError?: string;
}) {
  const redirectPath = safeRedirectPath(next, "/dashboard");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter an email address.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectPath)}`,
        },
      });

      if (signInError) {
        setError(signInError.message);
      } else {
        setSent(true);
      }
    } catch {
      setError("Could not send the sign-in link. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-9">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
              <span aria-hidden>/</span> account
            </p>
            <h1 className="mt-3 text-[26px] leading-tight font-medium tracking-[-0.035em]">
              Sign in to OpenLink
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
              Continue to your dashboard, API keys, and usage.
            </p>
          </div>

          {sent ? (
            <div className="rounded border border-line bg-surface p-5">
              <Mail className="size-5 text-foreground" aria-hidden />
              <h2 className="mt-3 text-[15px] font-medium">
                Check your email
              </h2>
              <p className="mt-1.5 text-[13px] leading-[1.7] text-muted">
                We sent a sign-in link to{" "}
                <span className="font-medium text-foreground">{email}</span>.
                Open it on this device to continue.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setError(null);
                }}
                className="mt-4 font-mono text-[11px] text-subtle underline decoration-line-strong underline-offset-2 hover:text-foreground"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              {error ? (
                <p
                  role="alert"
                  className="mb-4 rounded border border-danger/30 bg-danger/5 px-3 py-2 text-[12.5px] text-danger"
                >
                  {error}
                </p>
              ) : null}

              <div className="grid gap-2.5">
                <GoogleSignInButton
                  redirectTo={next}
                  className="h-11 w-full rounded"
                />
                <GithubSignInButton
                  redirectTo={next}
                  className="h-11 w-full rounded"
                />
              </div>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-line" />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  or
                </span>
                <span className="h-px flex-1 bg-line" />
              </div>

              <form onSubmit={submit} noValidate>
                <label
                  htmlFor="email"
                  className="font-mono text-[10.5px] text-subtle"
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  disabled={busy}
                  aria-invalid={Boolean(error)}
                  className="mt-1.5 h-11 w-full rounded border border-line-strong bg-surface px-3 text-[13.5px] outline-none transition-colors placeholder:text-faint focus:border-foreground disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded bg-foreground font-mono text-[12px] font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : null}
                  {busy ? "Sending link" : "Continue with email"}
                </button>
              </form>
            </>
          )}

          <p className="mt-8 text-center text-[11px] leading-relaxed text-faint">
            By continuing, you agree to use OpenLink responsibly and follow the
            project license.
          </p>
        </div>
      </div>

      <div className="relative hidden min-h-screen overflow-hidden bg-night lg:block">
        <Image
          src="/image.png"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-night/55" />
        <div className="absolute right-10 bottom-10 left-10 max-w-lg">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-night-muted">
            <span className="text-accent" aria-hidden>
              /
            </span>{" "}
            open source ai gateway
          </p>
          <p className="mt-3 text-4xl leading-[1.08] font-medium tracking-[-0.045em] text-night-text">
            One interface.
            <br />
            Multiple AI providers.
          </p>
        </div>
      </div>
    </div>
  );
}
