export function RequestAccessForm() {
  return (
    <div className="w-full max-w-md rounded border border-line bg-surface px-4 py-3.5">
      <p className="font-mono text-[12.5px] font-medium">
        <span className="select-none text-faint" aria-hidden>
          →
        </span>{" "}
        request access
      </p>
      <p className="mt-1.5 text-[13.5px] leading-[1.7] text-muted">
        Beta intake isn&apos;t open yet. Onboarding runs in batches — when it
        opens, the signup form will appear right here. No waitlist is collected
        today.
      </p>
    </div>
  );
}