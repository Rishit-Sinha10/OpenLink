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
  title,
  body,
  className = "",
}: {
  title: ReactNode;
  body?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex w-full flex-col ${className}`}>
      {/* Heading */}
      <h2 className="max-w-3xl text-[clamp(1.875rem,3.5vw,3rem)] leading-[1.08] text-balance text-ink font-lora">
        {title}
      </h2>
      {/* Description */}
      {body && (
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] font-normal tracking-[-0.015em] text-balance text-ink-muted sm:mt-4 sm:text-[17px]">
          {body}
        </p>
      )}
    </div>
  );
}
