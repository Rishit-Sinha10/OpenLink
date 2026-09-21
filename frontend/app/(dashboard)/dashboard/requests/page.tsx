import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/requests"
      title="Requests"
      description="Every request proxied through the OpenLink gateway."
      hint="No requests recorded in this period."
    />
  );
}