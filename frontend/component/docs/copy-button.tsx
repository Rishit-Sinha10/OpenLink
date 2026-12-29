"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({
  text,
  label = "Copy",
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
      className="inline-flex h-7 w-[76px] shrink-0 items-center justify-center gap-1.5 rounded-md font-mono text-[11.5px] text-neutral-400 transition-colors hover:bg-white/10 hover:text-neutral-100"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          {label}
        </>
      )}
    </button>
  );
}
