import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-subtle">
      <span className="text-brand" aria-hidden>
        /
      </span>
      {children}
    </p>
  );
}
export function SectionHeading({
  label,
  title,
  body,
  className = "",
}: {
  label?: string;
  title: ReactNode;
  body?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex max-w-2xl flex-col ${className}`}>
      {label ? <Eyebrow>{label}</Eyebrow> : null}
      <h2 className="mt-4 text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.06] font-semibold tracking-[-0.045em] text-ink">
        {title}
      </h2>
      {body ? (
        <p className="mt-4 max-w-2xl text-[12px] leading-snug text-ink-muted text-pretty">
          {body}
        </p>
      ) : null}
    </div>
  );
}
