import { CopyButton } from "./copy-button";
import { highlightCode } from "./highlight";
import type { CodeLang } from "@/app/docs/types";

export async function CodeBlock({
  code,
  lang,
  file,
}: {
  code: string;
  lang?: CodeLang;
  file?: string;
}) {
  const html = await highlightCode(code, lang ?? "text");
  const slug =
    file ?? (lang && lang !== "text" ? lang.toUpperCase() : "TERMINAL");

  return (
    <figure className="overflow-hidden rounded border border-line bg-surface">
      <div className="flex h-9 items-center justify-between gap-3 border-b border-line bg-background px-3">
        <figcaption className="truncate font-mono text-[11px] text-muted">
          {slug}
        </figcaption>
        <CopyButton text={code} />
      </div>
      {html ? (
        <div
          className="docs-code overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="docs-code overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.7] text-foreground">
          {code}
        </pre>
      )}
    </figure>
  );
}