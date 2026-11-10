export default function DashboardLoading() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center bg-background"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 font-mono text-[11px] text-subtle">
        <span
          className="size-3 animate-spin rounded-full border border-line-strong border-t-foreground"
          aria-hidden="true"
        />
        Loading
      </div>
    </div>
  );
}
