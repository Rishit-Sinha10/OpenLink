import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/playground"
      title="API Playground"
      description="Compose a request and run it against any connected provider."
      hint="Build a request against any provider."
    />
  );
}