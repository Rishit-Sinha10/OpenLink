import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/providers"
      title="Providers"
      description="Connected AI providers and their credentials."
      hint="Connect a provider to route traffic through it."
    />
  );
}