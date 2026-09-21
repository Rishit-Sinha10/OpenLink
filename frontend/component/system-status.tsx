export function SystemStatus() {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-l-2 border-foreground pl-3 font-mono text-[11px] text-muted">
      <span className="font-medium text-foreground">OPENLINK GATEWAY v0.4.1</span>
      <span aria-hidden className="text-faint">
        ·
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />
        3/3 providers up
      </span>
      <span aria-hidden className="text-faint">
        ·
      </span>
      <span>region in-1</span>
      <span aria-hidden className="text-faint">
        ·
      </span>
      <span>uptime 99.98%</span>
      <span aria-hidden className="text-faint">
        ·
      </span>
      <span className="text-ok">200 OK</span>
    </div>
  );
}