import type { LucideIcon } from "lucide-react";
import { cn } from "@/app/docs/utils";

/** Compact empty state shared by dashboard panels. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-5 py-10 text-center",
        className,
      )}
    >
      <span
        className="grid size-9 place-items-center rounded-lg border border-line bg-paper-soft/60 text-ink-subtle"
        aria-hidden="true"
      >
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <p className="mt-3 text-[13px] font-medium text-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-[240px] text-[12px] leading-relaxed text-ink-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
