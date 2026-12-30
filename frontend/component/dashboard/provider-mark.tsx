import { Server } from "lucide-react";
import { cn } from "@/app/docs/utils";
import { ProviderMark, knownProvider } from "../provider-mark";

/** Provider brand mark, falling back to a generic server glyph. */
export function ProviderIcon({
  provider,
  className,
}: {
  provider: string;
  className?: string;
}) {
  if (knownProvider(provider)) {
    return (
      <ProviderMark
        provider={provider}
        className={cn("size-[18px]", className)}
      />
    );
  }

  return (
    <Server
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
      strokeWidth={1.75}
    />
  );
}

export function ProviderTile({
  provider,
  className,
  size = "md",
}: {
  provider: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-md border border-line",
        size === "sm" ? "size-6 rounded-[6px]" : "size-9",
        className,
      )}
    >
      <ProviderIcon
        provider={provider}
        className={size === "sm" ? "size-3.5" : "size-[18px]"}
      />
    </span>
  );
}
