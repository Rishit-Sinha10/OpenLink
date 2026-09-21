import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/logs"
      title="Logs"
      description="Gateway events, retries, and cache behavior."
      hint="No retries, circuit opens, or cache misses in the last 24h"
    />
  );
}