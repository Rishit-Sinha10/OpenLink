import { SiteHeader } from "@/component/landing/site-header";
import { ArchitectureFlow } from "@/component/landing/architecture-flow";
import { ProviderEcosystem } from "@/component/landing/provider-ecosystem";
import { QuickStart } from "@/component/landing/quick-start";
import { Faq } from "@/component/landing/faq";
import { SiteFooter } from "@/component/landing/site-footer";
import { ProductPreview } from "@/component/landing/product-preview";
import { WhyOpenLink } from "@/component/landing/why-openlink";
import { OpenSource } from "@/component/landing/open-source";
import Link from "next/link";
import { GithubMark } from "@/component/ui/github-icon";
import { GITHUB_URL } from "@/lib/site";
import DemoDashboardPage from "./(dashboard)/demo/dashboard/page";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col gap-24 px-5 pt-3 pb-16 font-sans sm:px-7 md:gap-32">
      <SiteHeader />
      <>
        <section
          id="product"
          className="flex w-full min-w-0 scroll-mt-4 flex-col items-center px-4 pt-8 pb-7 text-center sm:pt-24 sm:pb-10"
        >
          <h1 className="mx-auto mt-5 max-w-3xl text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.045em] text-ink">
            One API for every <span className="text-accent">AI provider</span>
          </h1>

          <p className="mx-auto mt-5 max-w-md text-[13px] leading-[1.7] text-ink-muted sm:text-sm">
            Route requests, manage provider integrations, and standardize
            responses through one developer-first gateway.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/auth"
              className="inline-flex h-9 items-center justify-center rounded-md bg-ink px-4 text-[13px] font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Start building
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-line-strong bg-white px-4 text-[13px] font-medium text-ink transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <GithubMark className="size-4" aria-hidden />
              View on GitHub
            </a>
          </div>

          {/* Social proof: swap in real data (stars, user count, review badge) */}
          <div className="mt-9 flex items-center justify-center gap-3 text-[11px] text-ink-muted">
            <GithubMark className="size-3.5 text-ink" aria-hidden />
            <span className="tracking-widest text-ink" aria-hidden>
              0
            </span>
            <span className="h-3 w-px bg-line-strong" aria-hidden />
            <span>Trusted by developers shipping multi-provider AI</span>
          </div>
        </section>

        {/* Framed preview band */}
        <section
          aria-label="Illustrative OpenLink dashboard preview"
          className="relative w-full border-y border-line-strong bg-paper-soft px-4 py-8 sm:px-10 sm:py-12"
        >
          {/* crosshair corner marks */}
          <span
            aria-hidden
            className="absolute -top-[3px] -left-[3px] size-1.5 bg-ink"
          />
          <span
            aria-hidden
            className="absolute -top-[3px] -right-[3px] size-1.5 bg-ink"
          />
          <span
            aria-hidden
            className="absolute -bottom-[3px] -left-[3px] size-1.5 bg-ink"
          />
          <span
            aria-hidden
            className="absolute -right-[3px] -bottom-[3px] size-1.5 bg-ink"
          />

          <div className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-line-strong bg-white shadow-[0_24px_70px_-40px_rgba(0,0,0,0.25)]">
            <DemoDashboardPage />
          </div>
        </section>
      </>
      {/* <ProductPreview /> */}
      <WhyOpenLink />
      <ArchitectureFlow />
      <ProviderEcosystem />
      <QuickStart />
      <OpenSource />
      <Faq />
      <SiteFooter />
    </main>
  );
}
