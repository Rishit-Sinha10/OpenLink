import Link from "next/link";
import { OpenLinkMark } from "@/lib/icons";
export function Brand({
  inverse = false,
  className = "",
}: {
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="OpenLink home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <OpenLinkMark />
      <span
        className={`text-sm font-semibold tracking-[-0.035em] ${
          inverse ? "text-white" : "text-ink"
        }`}
      >
        OpenLink
      </span>
    </Link>
  );
}
