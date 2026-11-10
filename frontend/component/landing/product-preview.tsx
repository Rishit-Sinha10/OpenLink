import Link from "next/link";
import { SectionHeading } from "./section-heading";
import DemoDashboardPage from "@/app/(dashboard)/demo/dashboard/page";
const EMPTY_METRICS = ["Requests", "Avg. latency", "Tokens"];
export function ProductPreview() {
  return (
    <section
      id="dashboard"
      className="flex w-full min-w-0 scroll-mt-24 flex-col gap-8"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          title="Inspect usage. Control access."
          body="Review request history, provider usage, status codes, latency, and error details. Manage API keys and their limits from one dashboard."
        />
      </div>

      <div
        role="region"
        className="overflow-hidden rounded-lg border border-[#303030] bg-[#0A0A0A] text-[#FAFAFA] shadow-[0_24px_70px_-48px_rgba(0,0,0,0.55)]"
        aria-label="Illustrative OpenLink dashboard preview"
      >
        <DemoDashboardPage />
      </div>
    </section>
  );
}
