import Link from "next/link";
import { HeroRequest } from "@/component/landing/hero-request";
import { RequestAccessForm } from "@/component/landing/request-access-form";
const STEPS = [
  {
    n: "1",
    artifact: `POST /api/v1/generate`,
    title: "You call one endpoint.",
    body: "Your app sends a prompt and the provider it wants. One HTTP route, no provider SDKs to install.",
  },
  {
    n: "2",
    artifact: `provider: "gemini" | "sarvam"`,
    title: "You pick who answers.",
    body: "Each request names its provider. The gateway looks it up and hands off to the right adapter.",
  },
  {
    n: "3",
    artifact: `30 s timeout → 504`,
    title: "Slow providers fail fast.",
    body: "Every provider call is wrapped in a 30-second timeout. Instead of hanging or silently retrying, you get a clear error code.",
  },
  {
    n: "4",
    artifact: `{ provider, model, content }`,
    title: "One shape back.",
    body: "Every provider returns the same JSON — which provider answered, which model, and the text.",
  },
];

const PROVIDERS = [
  {
    provider: "Google",
    model: "gemini-3.6-flash",
    best: "multilingual general reasoning",
  },
  {
    provider: "Sarvam",
    model: "sarvam-105b",
    best: "Hindi and 22 more Indian languages, speech",
  },
];

const KEEPS = [
  {
    label: "your code",
    title: "Your logic stays.",
    body: "Prompts, model picks, and fallbacks stay yours. OpenLink is one fetch call — nothing else in your app changes.",
  },
  {
    label: "your keys",
    title: "Bring your own keys.",
    body: "Gemini and Sarvam connect with keys from your server env — GEMINI_API_KEY and SARVAM_API_KEY.",
  },
  {
    label: "your data",
    title: "Nothing is stored.",
    body: "A prompt goes to the provider you named, and the text comes straight back. OpenLink persists no prompts.",
  },
];

function Eyebrow({
  slug,
  children,
}: {
  slug: string;
  children?: React.ReactNode;
}) {
  return (
    <p className="mb-4 font-mono text-[11px] text-subtle">
      <span className="text-faint" aria-hidden>
        &gt;{" "}
      </span>
      {slug}
      {children}
    </p>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 w-full max-w-[880px] items-center justify-between px-5">
          <Link
            href="/"
            className="font-mono text-[13px] font-medium tracking-tight"
          >
            <span className="select-none text-faint" aria-hidden>
              &gt;{" "}
            </span>
            openlink
          </Link>
          <nav className="flex items-center gap-5 font-mono text-[11.5px] text-subtle">
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a
              href="#providers"
              className="transition-colors hover:text-foreground"
            >
              Providers
            </a>
            <Link
              href="/docs"
              className="transition-colors hover:text-foreground"
            >
              Docs
            </Link>
            <Link
              href="#access"
              className="rounded bg-foreground px-3 py-1.5 font-medium text-background transition-opacity hover:opacity-85"
            >
              Request access
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto w-full max-w-[880px] px-5 pt-16 pb-14 md:pt-24 md:pb-16">
          <Eyebrow slug="two providers · one endpoint" />
          <h1 className="max-w-xl font-mono text-[40px] leading-[1.08] font-medium tracking-tight md:text-[56px]">
            One endpoint.
            <br />
            Pick a provider.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-muted md:text-[17px]">
            OpenLink wraps Google Gemini and Sarvam behind one HTTP route. You
            name the provider per request, and every response comes back in the
            same shape — your code doesn&apos;t change.
          </p>

          <div className="mt-8">
            <HeroRequest />
          </div>

          <div id="access" className="mt-8 scroll-mt-8">
            <RequestAccessForm />
            <p className="mt-2.5 font-mono text-[11px] text-faint">
              no waitlist collected today · this page switches on the form at
              launch
            </p>
            <p className="mt-1 font-mono text-[11px]">
              Have an invite?{" "}
              <Link
                href="/auth"
                className="text-subtle underline decoration-line-strong underline-offset-2 transition-colors hover:text-foreground"
              >
                Open your dashboard →
              </Link>
            </p>
          </div>
        </section>

        <hr className="border-line" />

        <section className="mx-auto w-full max-w-[880px] px-5 py-14 md:py-20">
          <Eyebrow slug="setup" />
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-12">
            <div className="max-w-md">
              <h2 className="font-mono text-[22px] font-medium tracking-tight md:text-[26px]">
                One endpoint. Two adapters.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-muted">
                Most AI stacks are a pile of SDKs — one per provider, each with
                its own auth and its own response shape. OpenLink is a thin
                proxy: one HTTP route, and your app never imports a provider
                SDK.
              </p>
              <p className="mt-3 text-[15px] leading-[1.7] text-muted">
                Send a prompt with a provider name. Body in, text out — the same
                JSON either way.
              </p>
            </div>
            <div className="overflow-hidden rounded bg-foreground font-mono text-[12px] leading-relaxed text-neutral-300">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                <span className="text-[10px] text-white/40">client.ts</span>
              </div>
              <pre className="px-4 py-4 text-[11.5px]">{`const res = await fetch(
  "https://api.openlink.dev/api/v1/generate",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider: "gemini",
      prompt: "Summarize this thread",
    }),
  },
);

const { provider, model, content } = await res.json();`}</pre>
            </div>
          </div>
        </section>

        <hr className="border-line" />

        <section
          id="how"
          className="mx-auto w-full max-w-[880px] scroll-mt-8 px-5 py-14 md:py-20"
        >
          <Eyebrow slug="request-routing" />
          <h2 className="font-mono text-[22px] font-medium tracking-tight md:text-[26px]">
            How a request flows.
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-muted">
            One call in, one answer out. Four steps happen in between — in that
            order, every time.
          </p>

          <div className="mt-8">
            {STEPS.map((step) => (
              <div
                key={step.n}
                className="grid gap-3 border-t border-line py-7 md:grid-cols-[170px_1fr] md:gap-10"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-[11px] text-faint">
                    0{step.n}
                  </span>
                  <code className="mt-[-1px] rounded bg-surface px-2.5 py-1 font-mono text-[11.5px] text-foreground ring-1 ring-line">
                    {step.artifact}
                  </code>
                </div>
                <div className="max-w-md">
                  <h3 className="text-[15px] font-medium">{step.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.7] text-muted">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-line" />

        <section
          id="providers"
          className="mx-auto w-full max-w-[880px] scroll-mt-8 px-5 py-14 md:py-20"
        >
          <Eyebrow slug="providers — who answers, today" />
          <h2 className="font-mono text-[22px] font-medium tracking-tight md:text-[26px]">
            Two providers, one endpoint.
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-muted">
            You name the provider per request. Same route, same response shape —
            whichever one answers.
          </p>

          <div className="mt-8 overflow-x-auto rounded border border-line">
            <table className="w-full min-w-[640px] border-collapse bg-surface text-left">
              <thead>
                <tr className="border-b border-line">
                  {["Provider", "Model", "Best for"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-faint"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PROVIDERS.map((p, i) => (
                  <tr
                    key={p.provider}
                    className={i > 0 ? "border-t border-line" : ""}
                  >
                    <td className="px-4 py-3.5 font-mono text-[12px] font-medium">
                      {p.provider}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-subtle">
                      {p.model}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-muted">
                      {p.best}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[11px] text-faint">
            Models are the server defaults today. More providers ship as they
            get wired up.
          </p>
        </section>

        <hr className="border-line" />

        <section className="mx-auto w-full max-w-[880px] px-5 py-14 md:py-20">
          <Eyebrow slug="ownership — what stays yours" />
          <h2 className="font-mono text-[22px] font-medium tracking-tight md:text-[26px]">
            What stays yours.
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
            {KEEPS.map((keep) => (
              <div key={keep.label} className="max-w-xs md:px-6 md:first:pl-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  {keep.label}
                </p>
                <h3 className="mt-2 text-[15px] font-medium">{keep.title}</h3>
                <p className="mt-1.5 text-[14px] leading-[1.7] text-muted">
                  {keep.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-line" />

        <section className="mx-auto w-full max-w-[880px] px-5 py-16 text-center md:py-24">
          <Eyebrow slug="access" />
          <h2 className="font-mono text-[26px] font-medium tracking-tight md:text-[34px]">
            Request access
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-[1.7] text-muted">
            Beta intake is not open yet. We onboard in batches — when it opens,
            the form will land right here, and you&apos;ll start with one
            endpoint and a provider wired in.
          </p>
          <div className="mt-7 flex justify-center">
            <RequestAccessForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[880px] flex-col gap-3 px-5 py-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[12px] font-medium">
            <span className="select-none text-faint" aria-hidden>
              &gt;{" "}
            </span>
            openlink
          </p>
          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-subtle"
            aria-label="Footer"
          >
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a
              href="#providers"
              className="transition-colors hover:text-foreground"
            >
              Providers
            </a>
            <Link
              href="/docs"
              className="transition-colors hover:text-foreground"
            >
              Docs
            </Link>
            <a
              href="https://github.com/openlink/openlink"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
