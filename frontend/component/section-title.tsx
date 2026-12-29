import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionTitle({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-3.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
      <div className="min-w-0">
        <h2 className="text-[16px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
            {subtitle}
          </p>
        )}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-md text-[12.5px] font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {linkLabel}
          <ArrowUpRight
            className="size-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
