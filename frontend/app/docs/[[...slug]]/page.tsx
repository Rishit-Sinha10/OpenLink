import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsFrame } from "@/component/docs/docs-frame";
import { DocContent } from "@/component/docs/doc-content";
import { allPaths, DOC_PAGES, getDocPage } from "@/lib/docs/index";

export function generateStaticParams() {
  return allPaths();
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[[...slug]]">): Promise<Metadata> {
  const { slug = [] } = await params;
  const doc = getDocPage(slug);
  if (!doc) return {};

  return {
    title: `${doc.title} | OpenLink Docs`,
    description: doc.excerpt,
  };
}

export default async function DocsPage({
  params,
}: PageProps<"/docs/[[...slug]]">) {
  const { slug = [] } = await params;
  const doc = getDocPage(slug);
  if (!doc) notFound();

  const currentIndex = DOC_PAGES.findIndex((page) => page.path === doc.path);
  const previous = currentIndex > 0 ? DOC_PAGES[currentIndex - 1] : undefined;
  const next = DOC_PAGES[currentIndex + 1];
  const sections = doc.sections.filter((section) => section.label);

  return (
    <DocsFrame pathname={doc.path}>
      <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,720px)_160px]">
        <article className="min-w-0">
          <div className="mb-10 border-b border-line pb-8">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
              {doc.group}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-[40px]">
              {doc.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[16px] leading-7 text-muted">
              {doc.excerpt}
            </p>
          </div>

          <DocContent sections={doc.sections} />

          <nav
            aria-label="Documentation pages"
            className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={previous.path}
                className="group rounded-lg border border-line p-4 transition-colors hover:border-line-strong hover:bg-surface"
              >
                <span className="block text-xs text-subtle">Previous</span>
                <span className="mt-1 block text-sm font-medium group-hover:underline">
                  ← {previous.label}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={next.path}
                className="rounded-lg border border-line p-4 text-right transition-colors hover:border-line-strong hover:bg-surface"
              >
                <span className="block text-xs text-subtle">Next</span>
                <span className="mt-1 block text-sm font-medium hover:underline">
                  {next.label} →
                </span>
              </Link>
            )}
          </nav>
        </article>

        {sections.length > 0 && (
          <aside className="hidden xl:block">
            <nav aria-label="On this page" className="sticky top-24">
              <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-subtle">
                On this page
              </p>
              <ul className="space-y-2 border-l border-line">
                {sections.map((section) => {
                  const id = slugify(section.label);
                  return (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        className="block border-l border-transparent py-0.5 pl-3 text-[12px] leading-5 text-muted transition-colors hover:border-foreground hover:text-foreground"
                      >
                        {section.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        )}
      </div>
    </DocsFrame>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}
