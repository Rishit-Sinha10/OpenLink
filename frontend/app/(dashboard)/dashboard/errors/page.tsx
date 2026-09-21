import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/errors"
      title="Errors"
      description="Failed requests and provider incidents."
      hint="92 failures in 24h · mostly 429s from Sarvam; 2 timeouts, 1 disabled key"
    />
  );
}