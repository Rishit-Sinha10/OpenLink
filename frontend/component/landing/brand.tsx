import Link from "next/link";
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
      <span
        className={`text-[16px] font-semibold tracking-[-0.03em] ${
          inverse ? "text-white" : "text-ink"
        }`}
      >
        OpenLink
      </span>
    </Link>
  );
}
