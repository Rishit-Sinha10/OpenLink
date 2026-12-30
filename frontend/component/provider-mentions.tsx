import { Fragment, type ReactNode } from "react";
import { cn } from "@/app/docs/utils";
import { ProviderMark } from "./provider-mark";

const PROVIDER_MENTION = /\b(Gemini|Sarvam)\b/g;

/**
 * Renders prose copy with the matching provider brand mark placed inline
 * before every mention of Gemini or Sarvam.
 */
export function ProviderMentions({
  text,
  markClassName,
}: {
  text: string;
  markClassName?: string;
}) {
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(PROVIDER_MENTION)) {
    const index = match.index ?? 0;
    const name = match[0];
    if (index > lastIndex) parts.push(text.slice(lastIndex, index));
    parts.push(
      <span
        key={`${index}-${name}`}
        className="inline-flex items-baseline gap-1 font-medium whitespace-nowrap"
      >
        <ProviderMark
          provider={name}
          className={cn(
            "inline-block size-[1.05em] shrink-0 translate-y-[0.12em]",
            markClassName ?? "text-current",
          )}
        />
        {name}
      </span>,
    );
    lastIndex = index + name.length;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  if (parts.length === 0) return <>{text}</>;

  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>{part}</Fragment>
      ))}
    </>
  );
}
