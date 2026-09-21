import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/settings"
      title="Settings"
      description="Organization and gateway preferences."
      hint="Organization name, default region, and retention live here"
    />
  );
}