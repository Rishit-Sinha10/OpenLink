import Link from "next/link";
import { DOC_TREE } from "@/app/docs/index";
import type {
  Block,
  DocPage as DocPageData,
  DocTreeItem,
} from "@/app/docs/types";
import { CodeBlock } from "./code-block";
import { Toc } from "./toc";
import { SelectionFrame } from "../ui/selection-frame";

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
  "font-medium text-foreground underline decoration-line-strong underline-offset-2 transition-colors hover:decoration-foreground";

function Inline({ source }: { source: string }) {
  const nodes = parseInline(source);
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.t) {
          case "strong":
            return (
              <strong key={i} className="font-semibold text-foreground">
                {node.text}
              </strong>
            );
          case "code":
            return (
              <code
                key={i}
                className="rounded border border-line bg-background px-1 py-px font-mono text-[11.5px] text-foreground"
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
              <SelectionFrame>
                <a
                  key={i}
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
            return node.text;
        }
      })}
    </>
  );
}

const CALLOUT_TONES = {
  note: {
    border: "border-line-strong",
    title: "text-subtle",
    dot: "bg-foreground",
  },
  tip: { border: "border-ok/50", title: "text-ok", dot: "bg-ok" },
  warn: { border: "border-warn/60", title: "text-warn", dot: "bg-warn" },
} as const;

function Callout({
  tone,
  title,
  text,
}: {
  tone: "note" | "tip" | "warn";
  title?: string;
  text: string;
}) {
  const tones = CALLOUT_TONES[tone];
  return (
    <div className={`rounded border ${tones.border} bg-surface px-4 py-3.5`}>
      <p
        className={`flex items-center gap-2 font-lora text-[10px] font-medium uppercase tracking-[0.12em] ${tones.title}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${tones.dot}`} aria-hidden />
        {title ?? tone}
      </p>
      <p className="mt-1.5 text-[13.5px] leading-[1.7] text-muted">
        <Inline source={text} />
      </p>
    </div>
  );
}

function BlockList({ items, ordered }: { items: string[]; ordered: boolean }) {
  return ordered ? (
    <ol className="list-decimal space-y-2 pl-5 marker:text-faint">
      {items.map((item, i) => (
        <li key={i} className="pl-1 text-[14px] leading-[1.7] text-muted">
          <Inline source={item} />
        </li>
      ))}
    </ol>
  ) : (
    <ul className="list-disc space-y-2 pl-5 marker:text-faint">
      {items.map((item, i) => (
        <li key={i} className="pl-1 text-[14px] leading-[1.7] text-muted">
          <Inline source={item} />
        </li>
      ))}
    </ul>
  );
}

function BlockTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded border border-line">
      <table className="w-full min-w-[520px] border-collapse bg-surface text-left">
        <thead>
          <tr className="border-b border-line bg-background">
            {head.map((h, i) => (
              <th
                key={`${h}-${i}`}
                className="px-3.5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-faint"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i > 0 ? "border-t border-line" : ""}>
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`px-3.5 py-2.5 align-top text-[12.5px] leading-[1.7] ${
                    j === 0 ? "font-medium text-foreground" : "text-muted"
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
        <p key={index} className="text-[14px] leading-[1.75] text-muted">
          <Inline source={block.text} />
        </p>
      );
    case "h3":
      return (
        <h3
          key={index}
          className="pt-1 text-[15px] font-medium text-foreground"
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
  return (
    <Link
      href={item.path}
      className={`group flex flex-col gap-0.5 rounded border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong hover:bg-background ${
        dir === "next" ? "text-right" : ""
      }`}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
        {dir === "prev" ? "← previous" : "next →"}
      </span>
      <span className="text-[13.5px] font-medium text-foreground group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-2">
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
      <article className="min-w-0 flex-1 px-5 pt-10 pb-16 md:px-10 md:pt-12">
        <header className="border-b border-line pb-7">
          <p className="font-mono text-[11px] text-faint">{page.group}</p>
          <h1 className="mt-2 font-lora text-[28px] leading-tight font-medium tracking-tight md:text-[34px]">
            {page.title}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-muted">
            {page.excerpt}
          </p>
        </header>

        {page.sections.map((section, sectionIndex) => {
          const isIntro = section.label === "" && sectionIndex === 0;
          return (
            <section key={sectionIndex} className={isIntro ? "mt-6" : "mt-10"}>
              {section.label && (
                <h2
                  id={`section-${sectionIndex}`}
                  className="scroll-mt-24 font-lora text-[17px] font-medium tracking-tight text-foreground md:text-[18px]"
                >
                  {section.label}
                </h2>
              )}
              <div className={`space-y-5 ${section.label ? "mt-4" : ""}`}>
                {section.blocks.map((block, blockIndex) =>
                  renderBlock(block, blockIndex),
                )}
              </div>
            </section>
          );
        })}

        {(prev || next) && (
          <footer className="mt-12 border-t border-line pt-6">
            <div className="grid gap-3 md:grid-cols-2">
              {prev ? <PagerCard dir="prev" item={prev} /> : <span />}
              {next ? <PagerCard dir="next" item={next} /> : <span />}
            </div>
          </footer>
        )}
      </article>

      {sections.length > 0 && (
        <aside className="sticky top-20 hidden w-56 shrink-0 px-6 pt-12 xl:block">
          <Toc sections={sections} />
        </aside>
      )}
    </div>
  );
}
