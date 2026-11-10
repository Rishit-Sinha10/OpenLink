import { ArrowUpRight } from "lucide-react";
import { GithubMark } from "../ui/github-icon";
import { GITHUB_ISSUES_URL, GITHUB_URL, LICENSE_URL } from "@/lib/site";
import { SectionHeading } from "./section-heading";

export function OpenSource() {
  return (
    <section className="flex w-full min-w-0 flex-col gap-8">
      <SectionHeading
        title="Infrastructure you can inspect and run."
        body="OpenLink is MIT licensed. Read the implementation, self-host the gateway, or help extend the adapters."
      />
      <div className="grid gap-px overflow-hidden border border-[#303030] bg-[#303030] sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-36 flex-col justify-between bg-[#0A0A0A] p-5 text-[#FAFAFA] transition-colors hover:bg-[#141414]"
        >
          <GithubMark className="size-4" aria-hidden />
          <span>
            <span className="block text-[13px] font-medium">Source code</span>
            <span className="mt-1 flex items-center gap-1 font-mono text-[9px] text-[#A3A3A3]">
              GitHub repository
              <ArrowUpRight
                className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </span>
        </a>
        <a
          href={LICENSE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-36 flex-col justify-between bg-[#0A0A0A] p-5 text-[#FAFAFA] transition-colors hover:bg-[#141414]"
        >
          <span className="font-mono text-[11px] text-[#A3A3A3]">MIT</span>
          <span>
            <span className="block text-[13px] font-medium">
              Permissive license
            </span>
            <span className="mt-1 flex items-center gap-1 font-mono text-[9px] text-[#A3A3A3]">
              Read the license
              <ArrowUpRight
                className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </span>
        </a>
        <a
          href={`${GITHUB_URL}#installation`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-36 flex-col justify-between bg-[#0A0A0A] p-5 text-[#FAFAFA] transition-colors hover:bg-[#141414]"
        >
          <span className="font-mono text-[11px] text-[#A3A3A3]">
            Node.js / Bun
          </span>
          <span>
            <span className="block text-[13px] font-medium">Self-host</span>
            <span className="mt-1 flex items-center gap-1 font-mono text-[9px] text-[#A3A3A3]">
              Setup instructions
              <ArrowUpRight
                className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </span>
        </a>
        <a
          href={GITHUB_ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-36 flex-col justify-between bg-[#0A0A0A] p-5 text-[#FAFAFA] transition-colors hover:bg-[#141414]"
        >
          <span className="font-mono text-[11px] text-[#A3A3A3]">
            Issues / pull requests
          </span>
          <span>
            <span className="block text-[13px] font-medium">Contribute</span>
            <span className="mt-1 flex items-center gap-1 font-mono text-[9px] text-[#A3A3A3]">
              Open a discussion
              <ArrowUpRight
                className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
