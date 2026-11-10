import Link from "next/link";
export function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span
      className={`relative flex size-8 shrink-0 items-center justify-center rounded-[9px] ${
        inverse ? "bg-white text-ink" : "bg-ink text-white"
      }`}
      aria-hidden
    >
      <svg viewBox="0 0 20 20" className="size-[18px]" fill="none">
        <rect
          x="3"
          y="3"
          width="9"
          height="9"
          rx="2.4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="8"
          y="8"
          width="9"
          height="9"
          rx="2.4"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="8"
          y="8"
          width="3"
          height="3"
          rx="0.8"
          fill="currentColor"
          fillOpacity="0.55"
        />
      </svg>
    </span>
  );
}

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
      <BrandMark inverse={inverse} />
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
