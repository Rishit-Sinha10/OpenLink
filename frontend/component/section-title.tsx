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
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-[15px] font-medium tracking-tight">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 font-mono text-[11px] text-subtle">{subtitle}</p>
        )}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-subtle transition-colors hover:text-foreground"
        >
          {linkLabel}
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
        </Link>
      )}
    </div>
  );
}