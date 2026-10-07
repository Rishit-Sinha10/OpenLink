"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({
  text,
  label = "copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          // clipboard can be unavailable in non-secure contexts
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="flex h-6 w-[64px] shrink-0 items-center justify-center gap-1 rounded border border-line bg-surface font-mono text-[10.5px] text-subtle transition-colors hover:border-line-strong hover:text-foreground"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3" strokeWidth={2} />
          done
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" strokeWidth={1.75} />
          {label}
        </>
      )}
    </button>
  );
}