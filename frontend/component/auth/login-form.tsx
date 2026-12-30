"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CircleAlert,
  Loader2,
  Mail,
  Moon,
  Sun,
} from "lucide-react";
import { Brand } from "@/component/landing/brand";
import { GitHubMark } from "@/lib/icons";
import { GITHUB_URL, LICENSE_URL } from "@/lib/site";
import { createClient } from "@/utils/supabase/client";
import { safeRedirectPath } from "@/utils/supabase/safe-redirect";
import { AuthArt, GoogleG } from "@/component/ui/auth-icons";
import { useTheme } from "@/component/theme";

const destinations: Record<string, string> = {
  "/dashboard": "your dashboard",
  "/dashboard/api-keys": "your API keys",
  "/dashboard/playground": "the API Playground",
  "/dashboard/requests": "your requests",
  "/dashboard/providers": "your providers",
  "/dashboard/models": "your models",
  "/dashboard/logs": "your logs",
  "/dashboard/usage": "your usage overview",
  "/dashboard/errors": "your error reports",
  "/dashboard/settings": "your settings",
};

const providers = [
  { id: "google", name: "Google" },
  { id: "github", name: "GitHub" },
] as const;

type Provider = (typeof providers)[number]["id"];
type Pending = Provider | "email" | null;
type Notice = { target: "field" | "form"; text: string };

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[11px] px-3 text-[14px] font-medium tracking-[-0.018em] transition motion-safe:active:scale-[0.985] disabled:cursor-wait disabled:opacity-65";
const outlineButton = `${button} border border-[var(--edge)] bg-[var(--field)] shadow-[0_1px_2px_#00000008] hover:border-[var(--subtle)] hover:bg-[var(--hover)]`;
const primaryButton = `${button} w-full bg-[var(--primary)] text-white shadow-[inset_0_1px_0_#ffffff38,0_2px_4px_#30259729] hover:brightness-110`;
const navLink =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md text-[13px] font-medium tracking-[-.012em] transition-colors hover:text-[var(--accent)]";

function AuthHeader({
  night,
  onToggle,
}: {
  night: boolean;
  onToggle: () => void;
}) {
  return (
    <header className="flex min-h-[62px] items-center justify-between px-3 sm:min-h-[76px] sm:px-6">
      <Brand
        inverse={night}
        className="[&_img]:size-[27px] [&_span]:text-[17px] [&_span]:tracking-[-0.045em]"
      />
      <nav
        className="flex items-center gap-3 sm:gap-6"
        aria-label="OpenLink links"
      >
        <Link href="/docs" className={navLink} prefetch={false}>
          <BookOpen className="hidden size-4 sm:block" aria-hidden />
          Docs <ArrowUpRight className="size-3.5 sm:hidden" aria-hidden />
        </Link>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="OpenLink on GitHub"
          className={`${navLink} min-w-8 [&_svg.mark]:size-[17px]`}
        >
          <GitHubMark />
          <span className="hidden sm:inline">GitHub</span>
          <ArrowUpRight className="hidden size-3.5 sm:block" aria-hidden />
        </a>
        <span aria-hidden className="h-4 w-px bg-[var(--edge)]" />
        <button
          type="button"
          aria-label={night ? "Switch to light theme" : "Switch to dark theme"}
          aria-pressed={night}
          onClick={onToggle}
          title={night ? "Switch to light theme" : "Switch to dark theme"}
          className="-mx-2 grid size-11 cursor-pointer place-items-center rounded-full transition hover:bg-[var(--hover)]"
        >
          {night ? (
            <Sun aria-hidden className="size-[18px]" />
          ) : (
            <Moon aria-hidden className="size-[18px]" />
          )}
        </button>
      </nav>
    </header>
  );
}

function Valley({ night }: { night: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[21px] bg-[#aed2d8] sm:rounded-[26px]"
    >
      <Image
        src="/background.avif"
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className={`object-cover object-[46%_50%] transition-[filter] duration-500 ${night ? "brightness-[.56] saturate-[.7] hue-rotate-[42deg]" : ""}`}
      />
      <div
        className={`absolute inset-0 bg-[linear-gradient(180deg,#101541ad_0%,#2534744d_40%,#0a1622a1_100%)] transition-opacity duration-500 ${night ? "opacity-100" : "opacity-0"}`}
      />
      {night && (
        <svg className="absolute inset-x-0 top-0 h-[35%] w-full opacity-85">
          <defs>
            <pattern
              id="ol-sky"
              width="317"
              height="147"
              patternUnits="userSpaceOnUse"
              fill="white"
            >
              <circle cx="12" cy="18" r=".8" />
              <circle cx="132" cy="70" r="1.2" />
              <circle cx="96" cy="33" r=".65" />
              <circle cx="167" cy="19" r=".85" />
              <circle cx="231" cy="32" r=".6" />
              <circle cx="279" cy="112" r="1" />
              <circle cx="80" cy="116" r=".8" />
              <path d="M33 61q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ol-sky)" />
        </svg>
      )}
    </div>
  );
}

export function LoginForm({
  next,
  initialError,
}: {
  next?: string;
  initialError?: string;
}) {
  const redirectPath = safeRedirectPath(next, "/dashboard");
  const destination =
    destinations[redirectPath.split(/[?#]/)[0].replace(/\/$/, "")] ||
    "OpenLink";
  // Shares the site-wide theme so the choice carries across every page.
  const { theme, toggleTheme } = useTheme();
  const night = theme === "dark";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<Pending>(null);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(
    initialError
      ? { target: "form", text: "Sign-in didn’t finish. Please try again." }
      : null,
  );
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [retryIn, setRetryIn] = useState(0);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    // A browser can restore the pending OAuth state on Back.
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(null);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  useEffect(() => {
    if (retryIn <= 0) return;
    const timer = window.setTimeout(() => setRetryIn((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [retryIn]);

  function callbackUrl() {
    const url = new URL("/auth/callback", window.location.origin);
    url.searchParams.set("next", redirectPath);
    return url.toString();
  }

  async function signIn(provider: Provider) {
    if (busy) return;
    setBusy(provider);
    setNotice(null);
    try {
      const { data, error } = await createClient().auth.signInWithOAuth({
        provider,
        options: { redirectTo: callbackUrl() },
      });
      if (!error && data.url) return;
    } catch {
      // Use the same retry message for client and network errors.
    }
    const name = provider === "github" ? "GitHub" : "Google";
    setNotice({
      target: "form",
      text: `Couldn’t connect to ${name}. Try again or use email.`,
    });
    setBusy(null);
  }

  async function sendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (sent && retryIn > 0)) return;
    const address = email.trim();
    if (!address || input.current?.validity.typeMismatch) {
      setNotice({
        target: "field",
        text: address
          ? "Enter a valid email address."
          : "Enter your email address.",
      });
      input.current?.focus();
      return;
    }

    setBusy("email");
    setNotice(null);
    setResent(false);
    try {
      const { error } = await createClient().auth.signInWithOtp({
        email: address,
        options: { emailRedirectTo: callbackUrl() },
      });
      if (error) {
        setNotice({
          target: "form",
          text:
            error.status === 429
              ? "Please wait a minute before requesting another link."
              : "We couldn’t send the link. Check the address and try again.",
        });
        return;
      }
      setEmail(address);
      setResent(sent);
      setSent(true);
      setRetryIn(60);
      requestAnimationFrame(() => heading.current?.focus());
    } catch {
      setNotice({
        target: "form",
        text: "We couldn’t send the link. Check your connection and try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  function editEmail() {
    setSent(false);
    setRetryIn(0);
    setResent(false);
    setNotice(null);
    requestAnimationFrame(() => input.current?.select());
  }

  return (
    <div
      data-openlink-auth={night ? "night" : "day"}
      className={`flex min-h-svh flex-col bg-[var(--paper)] px-2 pb-2 font-sans text-[var(--text)] transition-colors duration-300 sm:px-4 sm:pb-4 [&_:focus-visible]:outline-[var(--accent)] ${
        night
          ? "[--paper:#101426] [--panel:#171b30] [--text:#f9f9ff] [--subtle:#c2c6dc] [--edge:#414760] [--field:#20253d] [--hover:#292e49] [--primary:#6658e5] [--accent:#b8b1ff] [color-scheme:dark]"
          : "[--paper:#fff] [--panel:#fff] [--text:#16161d] [--subtle:#60616e] [--edge:#dcdde5] [--field:#fff] [--hover:#f5f5fa] [--primary:#574be8] [--accent:#5044d4]"
      }`}
    >
      <style>{`
        html:has([data-openlink-auth]) { scrollbar-gutter: auto; }
        html:has([data-openlink-auth="night"]) { background: #101426; color-scheme: dark; }
      `}</style>
      <AuthHeader night={night} onToggle={toggleTheme} />
      <main className="relative isolate flex flex-1 items-center justify-center px-3 py-9 sm:px-8 sm:py-8 [@media(600px<height<=700px)]:py-4 [@media(max-height:600px)]:py-2">
        <Valley night={night} />
        <div className="w-full max-w-[436px] rounded-[30px] border border-white/50 bg-white/25 p-[6px] shadow-[0_25px_70px_-22px_rgba(6,29,49,0.42),0_2px_6px_#03273312] backdrop-blur-md sm:p-2">
          <section
            aria-labelledby="auth-heading"
            className="rounded-[22px] bg-[var(--panel)] px-5 pt-7 pb-6 shadow-[0_1px_5px_#00153a17] transition-colors duration-300 sm:px-9 sm:pt-8 sm:pb-7 [@media(600px<height<=700px)]:py-5 [@media(max-height:600px)]:py-4"
          >
            <AuthArt sent={sent} />
            <h1
              ref={heading}
              tabIndex={-1}
              id="auth-heading"
              className="mt-2 text-center font-lora text-[clamp(1.53rem,7.6vw,2.125rem)] leading-[1.2] font-normal tracking-[-0.045em] focus:outline-none"
            >
              {sent ? "Check your email" : "Sign in to OpenLink"}
            </h1>
            <div
              className="mt-2 text-center text-[14px] leading-relaxed tracking-[-0.015em] text-[var(--subtle)]"
              aria-live="polite"
            >
              {sent ? (
                <>
                  <p>
                    {resent
                      ? "We sent another link to"
                      : "We sent a sign-in link to"}{" "}
                    <strong className="block font-medium text-[var(--text)] [overflow-wrap:anywhere]">
                      {email}
                    </strong>
                  </p>
                  <p className="mt-3 text-balance">
                    Open it on this device to continue to {destination}.
                  </p>
                </>
              ) : (
                <p>Continue to {destination}.</p>
              )}
            </div>

            <form
              onSubmit={sendEmail}
              noValidate
              className="mt-6 [@media(600px<height<=700px)]:mt-4 [@media(max-height:600px)]:mt-3"
            >
              {!sent && (
                <>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-[13px] font-medium"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-[var(--subtle)]"
                      strokeWidth={1.65}
                    />
                    <input
                      ref={input}
                      id="email"
                      type="email"
                      name="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setNotice(null);
                      }}
                      disabled={!!busy}
                      required
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@company.com"
                      aria-invalid={notice?.target === "field"}
                      aria-describedby={
                        notice?.target === "field" ? "auth-error" : undefined
                      }
                      className="h-[46px] w-full min-w-0 rounded-[11px] border border-[var(--edge)] bg-[var(--field)] pr-3 pl-10 text-base shadow-[0_1px_2px_#00000005] transition placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:ring-3 focus:ring-indigo-400/20 focus:outline-none disabled:opacity-65 aria-invalid:border-red-500 sm:text-[14px]"
                    />
                  </div>
                </>
              )}
              {notice && (
                <p
                  id="auth-error"
                  role="alert"
                  className={`mt-3 flex items-start gap-2 text-[13px] leading-5 ${night ? "text-rose-300" : "text-red-700"}`}
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {notice.text}
                </p>
              )}
              <button
                type="submit"
                className={`${primaryButton} ${sent ? "mt-2 disabled:cursor-default" : "mt-3"}`}
                disabled={!!busy || (sent && retryIn > 0)}
                aria-busy={busy === "email"}
              >
                {busy === "email" ? (
                  <>
                    <Loader2
                      aria-hidden
                      className="size-4 motion-safe:animate-spin"
                    />
                    Sending link…
                  </>
                ) : sent ? (
                  retryIn > 0 ? (
                    `Resend link in ${retryIn}s`
                  ) : (
                    "Resend link"
                  )
                ) : (
                  <>
                    Send sign-in link{" "}
                    <ArrowRight className="size-4" aria-hidden />
                  </>
                )}
              </button>
              {sent ? (
                <button
                  className={`${button} mt-2 w-full hover:bg-[var(--hover)]`}
                  type="button"
                  disabled={!!busy}
                  onClick={editEmail}
                >
                  <ArrowLeft aria-hidden className="size-4" />
                  Use a different email
                </button>
              ) : (
                <>
                  <div className="my-5 flex items-center gap-3 text-[12px] text-[var(--subtle)] [@media(600px<height<=700px)]:my-4 [@media(max-height:600px)]:my-3">
                    <span className="h-px flex-1 bg-[var(--edge)]" />
                    or continue with
                    <span className="h-px flex-1 bg-[var(--edge)]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {providers.map(({ id, name }) => (
                      <button
                        key={id}
                        type="button"
                        className={`${outlineButton} [&_svg.mark]:size-[18px]`}
                        disabled={!!busy}
                        onClick={() => signIn(id)}
                        aria-busy={busy === id}
                        aria-label={
                          busy === id
                            ? `Connecting to ${name}`
                            : `Continue with ${name}`
                        }
                      >
                        {busy === id ? (
                          <Loader2
                            aria-hidden
                            className="size-4 motion-safe:animate-spin"
                          />
                        ) : id === "google" ? (
                          <GoogleG className="size-[18px]" />
                        ) : (
                          <GitHubMark />
                        )}
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </form>

            {!sent && (
              <p className="mx-auto mt-6 max-w-[31rem] text-center text-[12px] leading-[1.55] text-balance text-[var(--subtle)] [@media(600px<height<=700px)]:mt-4 [@media(max-height:600px)]:mt-3">
                By continuing, you agree to use OpenLink responsibly and follow
                the{" "}
                <a
                  href={LICENSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-current/50 underline-offset-[3px] hover:text-[var(--accent)]"
                >
                  project license
                </a>
                .
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
