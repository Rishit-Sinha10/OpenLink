import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/usage"
      title="Usage"
      description="Volume and cost across providers."
      hint="Tokens billed per provider, rolled up daily · 12.4M in the last 30 days"
    />
  );
}