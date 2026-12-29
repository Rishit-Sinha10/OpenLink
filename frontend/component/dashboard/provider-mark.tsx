import { Server } from "lucide-react";
import { cn } from "@/app/docs/utils";

/**
 * Provider marks reuse the Gemini and Sarvam glyphs from the landing page
 * feature demos, drawn in the forest-green brand accent.
 */
export function ProviderIcon({
  provider,
  className,
}: {
  provider: string;
  className?: string;
}) {
  const key = provider.toLowerCase();

  if (key === "gemini") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
        className={cn("size-[18px] shrink-0", className)}
      >
        <path d="M16 3.5c1.15 6.35 5.15 10.35 12.5 12.5-7.35 1.15-11.35 5.15-12.5 12.5C14.85 21.15 10.85 17.15 3.5 16 10.85 13.85 14.85 9.85 16 3.5Z" />
      </svg>
    );
  }

  if (key === "sarvam") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={cn("size-[18px] shrink-0", className)}
      >
        <path
          d="M4 16h3m3-6v12m5-16v20m5-15v10m5-7v4m3-2h1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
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
        "grid shrink-0 place-items-center rounded-md border border-line bg-paper-soft/60 text-[#28594d]",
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
