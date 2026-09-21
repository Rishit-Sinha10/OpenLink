import { SectionPlaceholder } from "@/component/section-placeholder";

export default function Page() {
  return (
    <SectionPlaceholder
      path="/dashboard/api-keys"
      title="API Keys"
      description="Keys for authenticating against OpenLink."
      hint="Create a key to authenticate gateway requests."
    />
  );
}