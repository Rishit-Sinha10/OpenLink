import type { Metadata } from "next";
import { DocsShell } from "@/component/docs/docs-shell";

export const metadata: Metadata = {
  title: {
    default: "Docs — OpenLink",
    template: "%s — OpenLink",
  },
  description:
    "One API for every model. Documentation for the OpenLink unified gateway — providers, routing, API reference, and guides.",
};

export default function DocsLayout({
  children,
  inverse=false;
}: {
  children: React.ReactNode;
  inverse:boolean;
}) {
  return <DocsShell>{children}</DocsShell>;
}