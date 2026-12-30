import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DOC_TREE } from "@/app/docs/index";
import type {
  Block,
  DocPage as DocPageData,
  DocTreeItem,
} from "@/app/docs/types";
import { CodeBlock } from "./code-block";
import { Toc } from "./toc";
import { SelectionFrame } from "../ui/selection-frame";
import { ProviderMentions } from "../provider-mentions";

type InlineNode =
  | { t: "text"; text: string }
  | { t: "code"; text: string }
  | { t: "strong"; text: string }
  | { t: "link"; label: string; href: string };

const INLINE_RE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

function parseInline(source: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let last = 0;
  INLINE_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = INLINE_RE.exec(source)) !== null) {
    if (match.index > last) {
      nodes.push({ t: "text", text: source.slice(last, match.index) });
    }
    if (match[1] !== undefined) {
      nodes.push({ t: "strong", text: match[1] });
    } else if (match[2] !== undefined) {
      nodes.push({ t: "code", text: match[2] });
    } else {
      nodes.push({ t: "link", label: match[3], href: match[4] });
    }
    last = match.index + match[0].length;
  }
  if (last < source.length) {
    nodes.push({ t: "text", text: source.slice(last) });
  }
  return nodes;
}

const linkClass =
  "font-medium text-foreground underline decoration-line-strong underline-offset-[3px] transition-colors hover:decoration-foreground";

function Inline({ source }: { source: string }) {
  const nodes = parseInline(source);
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.t) {
          case "strong":
            return (
              <strong key={i} className="font-semibold text-foreground">
                <ProviderMentions text={node.text} />
              </strong>
            );
          case "code":
            return (
              <code
                key={i}
                className="rounded-[5px] bg-elevated px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
              >
                {node.text}
              </code>
            );
          case "link":
            return node.href.startsWith("/") ? (
              <Link key={i} href={node.href} className={linkClass}>
                {node.label}
              </Link>
            ) : (
              <SelectionFrame key={i}>
                <a
                  href={node.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {node.label}
                </a>
              </SelectionFrame>
            );
          default:
            return <ProviderMentions key={i} text={node.text} />;
        }
      })}
    </>
  );
}

const CALLOUT_TITLES = {
  note: "Note",
  tip: "Tip",
  warn: "Warning",
} as const;

/**
 * Callouts are typographic, not boxed: a quiet rule and a bold label.
 * Tone never changes colour, so the docs stay strictly monochrome.
 */
function Callout({
  tone,
  title,
  text,
}: {
  tone: "note" | "tip" | "warn";
  title?: string;
  text: string;
}) {
  return (
    <aside className="border-l-2 border-line-strong py-0.5 pl-4">
      <p className="text-[13px] font-semibold text-foreground">
        {title ?? CALLOUT_TITLES[tone]}
      </p>
      <p className="mt-1 text-[14.5px] leading-[1.7] text-secondary">
        <Inline source={text} />
      </p>
    </aside>
  );
}

function BlockList({ items, ordered }: { items: string[]; ordered: boolean }) {
  const className =
    "space-y-2.5 pl-5 text-[15px] leading-[1.75] text-secondary marker:text-muted";
  if (ordered) {
    return (
      <ol className={`list-decimal ${className}`}>
        {items.map((item, i) => (
          <li key={i} className="pl-1.5">
            <Inline source={item} />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className={`list-disc ${className}`}>
      {items.map((item, i) => (
        <li key={i} className="pl-1.5">
          <Inline source={item} />
        </li>
      ))}
    </ul>
  );
}

function BlockTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse border-t border-line text-left">
        <thead>
          <tr className="border-b border-line">
            {head.map((h, i) => (
              <th
                key={`${h}-${i}`}
                className="py-2.5 pr-5 text-[13px] font-medium text-foreground"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`py-3 pr-5 align-top text-[14px] leading-[1.65] ${
                    j === 0 ? "font-medium text-foreground" : "text-secondary"
                  }`}
                >
                  <Inline source={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlock(block: Block, index: number) {
  switch (block.t) {
    case "p":
      return (
        <p key={index} className="text-[15px] leading-[1.75] text-secondary">
          <Inline source={block.text} />
        </p>
      );
    case "h3":
      return (
        <h3
          key={index}
          className="pt-1 text-[16px] font-semibold tracking-[-0.01em] text-foreground"
        >
          <Inline source={block.text} />
        </h3>
      );
    case "code":
      return (
        <CodeBlock
          key={index}
          code={block.code}
          lang={block.lang}
          file={block.file}
        />
      );
    case "callout":
      return (
        <Callout
          key={index}
          tone={block.tone}
          title={block.title}
          text={block.text}
        />
      );
    case "ul":
      return <BlockList key={index} items={block.items} ordered={false} />;
    case "ol":
      return <BlockList key={index} items={block.items} ordered={true} />;
    case "table":
      return <BlockTable key={index} head={block.head} rows={block.rows} />;
  }
}

const NAV_ITEMS = DOC_TREE.flatMap((group) => group.items).filter(
  (item) => !item.external,
);

function prevNext(path: string) {
  const index = NAV_ITEMS.findIndex((item) => item.path === path);
  return {
    prev: index > 0 ? NAV_ITEMS[index - 1] : null,
    next:
      index >= 0 && index < NAV_ITEMS.length - 1 ? NAV_ITEMS[index + 1] : null,
  };
}

function PagerCard({ dir, item }: { dir: "prev" | "next"; item: DocTreeItem }) {
  const isNext = dir === "next";
  return (
    <Link
      href={item.path}
      className={`group flex flex-col gap-1 rounded-lg px-3 py-2.5 transition-colors hover:bg-elevated ${
        isNext ? "sm:items-end sm:text-right" : ""
      }`}
    >
      <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-muted">
        {!isNext && <ArrowLeft aria-hidden className="h-3.5 w-3.5" />}
        {isNext ? "Next" : "Previous"}
        {isNext && <ArrowRight aria-hidden className="h-3.5 w-3.5" />}
      </span>
      <span className="text-[14px] font-medium text-foreground">
        {item.label}
      </span>
    </Link>
  );
}

export function DocPage({ page }: { page: DocPageData }) {
  const { prev, next } = prevNext(page.path);
  const sections = page.sections
    .map((section, index) => ({
      label: section.label,
      key: `section-${index}`,
    }))
    .filter((section) => section.label.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-[1180px] items-start">
      <article className="min-w-0 flex-1 px-5 pb-20 pt-10 md:px-12 md:pt-14">
        <div className="mx-auto max-w-[720px]">
          <header className="border-b border-line pb-8">
            <p className="text-[13px] font-medium text-muted">{page.group}</p>
            <h1 className="mt-3 text-[32px] font-semibold leading-[1.15] tracking-[-0.035em] text-foreground md:text-[36px]">
              {page.title}
            </h1>
            <p className="mt-4 max-w-[600px] text-[16px] leading-[1.7] text-secondary">
              <ProviderMentions text={page.excerpt} />
            </p>
          </header>

          {page.sections.map((section, sectionIndex) => {
            const isIntro = section.label === "" && sectionIndex === 0;
            return (
              <section
                key={sectionIndex}
                className={isIntro ? "mt-8" : "mt-12"}
              >
                {section.label && (
                  <h2
                    id={`section-${sectionIndex}`}
                    className="scroll-mt-24 text-[20px] font-semibold leading-snug tracking-[-0.025em] text-foreground"
                  >
                    {section.label}
                  </h2>
                )}
                <div
                  className={`space-y-5 ${section.label ? "mt-4" : ""}`}
                >
                  {section.blocks.map((block, blockIndex) =>
                    renderBlock(block, blockIndex),
                  )}
                </div>
              </section>
            );
          })}

          {(prev || next) && (
            <footer className="mt-14 border-t border-line pt-6">
              <div className="-mx-3 grid gap-2 sm:grid-cols-2">
                {prev ? (
                  <PagerCard dir="prev" item={prev} />
                ) : (
                  <span className="hidden sm:block" />
                )}
                {next ? <PagerCard dir="next" item={next} /> : <span />}
              </div>
            </footer>
          )}
        </div>
      </article>

      {sections.length > 0 && (
        <aside className="sticky top-16 hidden w-60 shrink-0 self-start px-6 pt-14 xl:block">
          <Toc sections={sections} />
        </aside>
      )}
    </div>
  );
}
