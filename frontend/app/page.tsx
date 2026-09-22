import Link from "next/link";
import { HeroRequest } from "@/component/landing/hero-request";
import { RequestAccessForm } from "@/component/landing/request-access-form";
const STEPS = [
  {
    n: "1",
    artifact: `POST /v1/chat`,
    title: "You call one endpoint.",
    body: "Your app issues a single request. It never names a provider, and a 200 means the work is done.",
  },
  {
    n: "2",
    artifact: `weight: latency · availability · cost · language`,
    title: "OpenLink picks the model.",
    body: "It weighs what's live, what's fast, what's cheap, and what can answer in the language of the message.",
  },
  {
    n: "3",
    artifact: `429 → back off → next provider → 200 OK`,
    title: "A stumble never reaches you.",
    body: "On a rate limit or a timeout, the same request finishes on the next provider. Your user only sees the reply.",
  },
  {
    n: "4",
    artifact: `one log · one dashboard · one invoice`,
    title: "You see all of it.",
    body: "Every hop is recorded — response time, model, and the decimal of cost — in one place.",
  },
];

const PROVIDERS = [
  {
    provider: "Anthropic",
    model: "Claude Sonnet",
    best: "careful general reasoning",
    region: "us",
    reliability: "99.6%",
  },
  {
    provider: "Google",
    model: "Gemini 2.5",
    best: "long context, multimodal",
    region: "global",
    reliability: "99.3%",
  },
  {
    provider: "Sarvam",
    model: "Sarvam AI",
    best: "Hindi + 22 Indian languages, speech",
    region: "in-1",
    reliability: "98.9%",
  },
];

const KEEPS = [
  {
    label: "your interface",
    title: "You keep your code.",
    body: "Your SDK, your prompts, your logic all stay. OpenLink sits behind the key that's already in your config.",
  },
  {
    label: "your keys",
    title: "One secret, one door.",
    body: "Create, rotate, and retire a single key — and see who used it, and when, in one place.",
  },
  {
    label: "your money",
    title: "One bill that adds up.",
    body: "All three providers appear on one invoice with per-provider lines. Cost stops being an archaeology project.",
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
            <a
              href="https://openlink.dev/docs"
              className="transition-colors hover:text-foreground"
            >
              Docs
            </a>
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
          <Eyebrow slug="one API for every model" />
          <h1 className="max-w-xl font-mono text-[40px] leading-[1.08] font-medium tracking-tight md:text-[56px]">
            One API key.
            <br />
            Every model.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-muted md:text-[17px]">
            OpenLink sits in front of Claude, Gemini, and Sarvam and gives your
            app a single endpoint, a single key, and a single bill. Your code
            doesn&apos;t change — the keys in your config do.
          </p>

          <div className="mt-8">
            <HeroRequest />
          </div>

          <div id="access" className="mt-8 scroll-mt-8">
            <RequestAccessForm />
            <p className="mt-2.5 font-mono text-[11px] text-faint">
              Batch onboarding every Tuesday · no card · no contract
            </p>
            <p className="mt-1 font-mono text-[11px]">
              Already have a key?{" "}
              <Link
                href="/auth"
                className="text-subtle underline decoration-line-strong underline-offset-2 transition-colors hover:text-foreground"
              >
                Open your dashboard →
              </Link>
            </p>
          </div>

          <p className="mt-12 border-t border-line pt-4 font-mono text-[11px] tracking-wide text-faint">
            uptime 99.98% · 3 providers · region in-1 · gateway v0.4.1
          </p>
        </section>

        <hr className="border-line" />

        <section className="mx-auto w-full max-w-[880px] px-5 py-14 md:py-20">
          <Eyebrow slug="setup" />
          <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-12">
            <div className="max-w-md">
              <h2 className="font-mono text-[22px] font-medium tracking-tight md:text-[26px]">
                The setup: a base_url and a key.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-muted">
                Most AI stacks are a pile of SDKs — one per provider, each with
                its own auth, its own error shapes, its own billing portal.
                OpenLink replaces the pile with one endpoint that speaks the API
                you already know.
              </p>
              <p className="mt-3 text-[15px] leading-[1.7] text-muted">
                Swap the base_url and the key. Your calls, retries, and timeouts
                read exactly the same.
              </p>
            </div>
            <div className="overflow-hidden rounded bg-foreground font-mono text-[12px] leading-relaxed text-neutral-300">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                <span className="text-[10px] text-white/40">bridge.py</span>
              </div>
              <pre className="px-4 py-4 text-[11.5px]">{`# the whole migration from SDKs —
client = OpenAI
  .base_url="https://api.openlink.dev"
  .api_key=ENV["OPENLINK_KEY"]`}</pre>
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
            Three providers, one endpoint.
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-muted">
            You never pick one for good. When a request arrives, OpenLink picks
            the best answerer — and your app stays out of the argument.
          </p>

          <div className="mt-8 overflow-x-auto rounded border border-line">
            <table className="w-full min-w-[640px] border-collapse bg-surface text-left">
              <thead>
                <tr className="border-b border-line">
                  {[
                    "Provider",
                    "Model",
                    "Best for",
                    "Region",
                    "Reliability",
                  ].map((h) => (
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
                    <td className="px-4 py-3.5 font-mono text-[11px] text-subtle">
                      {p.region}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-ok tabular-nums">
                      {p.reliability}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[11px] text-faint">
            Reliability measured through OpenLink over the trailing 30 days.
            More providers ship every quarter.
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
            We onboard in batches, every Tuesday. You&apos;ll leave with one
            key, three providers, and a dashboard that talks back.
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
            <a
              href="https://openlink.dev/docs"
              className="transition-colors hover:text-foreground"
            >
              Docs
            </a>
            <a
              href="https://github.com/openlink/openlink"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </nav>
        </div>
        <div className="mx-auto w-full max-w-[880px] px-5 pb-6">
          <p className="border-t border-line pt-4 font-mono text-[11px] text-faint">
            © 2026 openlink · keys stay in your config · region in-1 ·{" "}
            <span className="text-ok">200 OK</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
