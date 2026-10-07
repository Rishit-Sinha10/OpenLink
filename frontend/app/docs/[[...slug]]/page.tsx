import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocPage } from "@/component/docs/doc-page";
import { allPaths, getDocPage } from "@/app/docs/index";

export const dynamicParams = false;

export function generateStaticParams() {
  return allPaths();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocPage(slug);
  if (!page) return {};
  return {
    title: page.path === "/docs" ? "Docs" : page.title,
    description: page.excerpt,
  };
}

export default async function DocsRoute({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = getDocPage(slug);
  if (!page) notFound();
  return <DocPage page={page} />;
}