export function PageHeader({
  path,
  title,
  description,
  children,
}: {
  path: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-9">
      <div>
        <p className="mb-1.5 font-mono text-[11px] text-subtle">
          <span className="text-faint" aria-hidden>
            &gt;{" "}
          </span>
          GET {path}
        </p>
        <h1 className="text-xl font-medium tracking-tight md:text-2xl">{title}</h1>
        {description && (
          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}