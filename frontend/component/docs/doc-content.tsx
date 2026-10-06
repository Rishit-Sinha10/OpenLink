import Link from "next/link";
import type { Block, DocSection } from "@/lib/docs/types";

export function DocContent({ sections }: { sections: DocSection[] }) {
  return (
    <div className="space-y-10">
      {sections.map((section, index) => {
        const id = section.label ? slugify(section.label) : undefined;
        return (
          <section key={`${section.label}-${index}`} id={id} className="scroll-mt-24">
            {section.label && (
              <h2 className="mb-4 text-xl font-semibold tracking-tight">
                {section.label}
              </h2>
            )}
            <div className="space-y-4">
              {section.blocks.map((block, blockIndex) => (
                <DocBlock
                  key={`${section.label}-${blockIndex}`}
                  block={block}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DocBlock({ block }: { block: Block }) {
  switch (block.t) {
    case "p":
      return (
        <p className="text-[14px] leading-7 text-muted">
          <InlineText text={block.text} />
        </p>
      );
    case "h3":
      return (
        <h3 className="pt-2 text-base font-semibold tracking-tight">
          <InlineText text={block.text} />
        </h3>
      );
    case "code":
      return (
        <div className="overflow-hidden rounded-lg border border-line bg-[#111111] text-neutral-200">
          {(block.file || block.lang) && (
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-[11px] text-neutral-400">
                {block.file ?? block.lang}
              </span>
              {block.file && block.lang && (
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  {block.lang}
                </span>
              )}
            </div>
          )}
          <pre className="overflow-x-auto p-4 text-[12px] leading-6">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "callout":
      return (
        <aside
          className={`rounded-r-lg border-l-2 px-4 py-3 ${
            block.tone === "warn"
              ? "border-warn bg-warn/5"
              : block.tone === "tip"
                ? "border-ok bg-ok/5"
                : "border-line-strong bg-surface"
          }`}
        >
          {block.title && (
            <p className="mb-1 text-[13px] font-semibold">{block.title}</p>
          )}
          <p className="text-[13px] leading-6 text-muted">
            <InlineText text={block.text} />
          </p>
        </aside>
      );
    case "ul":
    case "ol": {
      const List = block.t === "ul" ? "ul" : "ol";
      return (
        <List
          className={`space-y-2 pl-5 text-[14px] leading-7 text-muted ${
            block.t === "ul" ? "list-disc" : "list-decimal"
          }`}
        >
          {block.items.map((item, index) => (
            <li key={`${index}-${item}`}>
              <InlineText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-max border-collapse text-left text-[13px]">
            <thead className="bg-surface">
              <tr className="border-b border-line">
                {block.head.map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-wide text-subtle"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={rowIndex > 0 ? "border-t border-line" : ""}
                >
                  {block.head.map((_, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="max-w-sm px-4 py-3 leading-6 text-muted"
                    >
                      <InlineText text={row[cellIndex] ?? ""} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);

  return (
    <>
      {parts.map((part, index) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          if (href.startsWith("/")) {
            return (
              <Link
                key={index}
                href={href}
                className="font-medium text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
              >
                {label}
              </Link>
            );
          }
          return (
            <a
              key={index}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline decoration-line-strong underline-offset-4 hover:decoration-foreground"
            >
              {label}
            </a>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={index}
              className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.9em] text-foreground"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      })}
    </>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}
