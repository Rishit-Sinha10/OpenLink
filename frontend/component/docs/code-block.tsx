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
    <figure className="overflow-hidden rounded-lg border border-code-border bg-code">
      <div className="flex h-11 items-center justify-between gap-3 border-b border-code-border pl-4 pr-2.5">
        <figcaption className="truncate font-mono text-[12px] text-neutral-400">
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
        <pre className="docs-code overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.7] text-code-foreground">
          {code}
        </pre>
      )}
    </figure>
  );
}
