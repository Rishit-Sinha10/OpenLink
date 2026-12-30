export function SelectionFrame({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block border border-line-strong px-1 font-medium whitespace-nowrap">
      {children}

      {[
        "-top-1 -left-1",
        "-top-1 -right-1",
        "-bottom-1 -left-1",
        "-bottom-1 -right-1",
      ].map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={`absolute size-2 border border-line-strong bg-background ${position}`}
        />
      ))}
    </span>
  );
}
