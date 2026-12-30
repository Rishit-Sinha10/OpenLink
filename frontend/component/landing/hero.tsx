import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GithubMark } from "../ui/github-icon";
import { GITHUB_URL } from "@/lib/site";
import { SelectionFrame } from "../ui/selection-frame";
import { ProviderMark } from "../provider-mark";

const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-medium motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:px-5 sm:text-sm";

export function Hero() {
  return (
    <section
      id="product"
      aria-labelledby="product-title"
      className="@container relative isolate flex w-full min-w-0 scroll-mt-24 flex-col items-center gap-7 text-center font-sans sm:gap-8"
    >
      <div className="flex w-full min-w-0 flex-col items-center gap-4 sm:gap-5">
        <h1
          id="product-title"
          className="text-[clamp(1.625rem,10cqw,4.75rem)] leading-[1.075] font-lora tracking-[-0.06em] text-balance text-ink"
        >
          Switch AI providers.{" "}
          <span className="block bg-[#28594d] bg-[linear-gradient(#05282770,#05282770),url(/background.avif)] bg-cover bg-clip-text bg-position-[50%_60%] pr-[0.04em] pb-[0.06em] text-transparent font-lora forced-colors:text-ink">
            Keep the same API.
          </span>
        </h1>

        <p className="w-[min(100%,34rem)] text-[15px] leading-[1.65] tracking-[-0.012em] text-balance text-ink-muted sm:text-[17px]">
          Choose{" "}
          <span className="inline-flex items-center gap-1 align-baseline font-medium text-ink">
            <ProviderMark
              provider="gemini"
              className="inline-block size-[1.05em] translate-y-[0.1em] text-forest"
            />
            Gemini
          </span>{" "}
          or{" "}
          <span className="inline-flex items-center gap-1 align-baseline font-medium text-ink">
            <ProviderMark
              provider="sarvam"
              className="inline-block size-[1.05em] translate-y-[0.1em] text-forest"
            />
            Sarvam
          </span>{" "}
          with a single <SelectionFrame>provider</SelectionFrame> field.
          OpenLink returns the same response format for both.
        </p>
      </div>

      <div className="flex flex-wrap items-stretch justify-center gap-3 @max-[312px]:w-full @max-[312px]:flex-col">
        <Link
          href="/auth"
          className={`group ${action} bg-ink text-background hover:bg-ink/85`}
        >
          Start building
        </Link>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${action} border border-line-strong bg-surface text-ink hover:bg-paper-soft`}
        >
          <GithubMark className="size-4" />
          View on GitHub
        </a>
      </div>
    </section>
  );
}
