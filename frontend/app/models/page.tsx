import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/models"
      title="Models"
      description="Models exposed through the unified API."
      hint="Models appear here once a provider is connected."
    />
  );
}