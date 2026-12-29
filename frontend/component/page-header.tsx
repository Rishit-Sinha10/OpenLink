export function PageHeader({
  title,
  description,
  children,
}: {
  /** Kept for call-site compatibility; titles are resolved by the topbar. */
  path?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8">
      <div className="min-w-0">
        <h1 className="font-lora text-[28px] leading-[1.12] tracking-[-0.035em] text-ink sm:text-[30px] lg:text-[32px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  );
}
