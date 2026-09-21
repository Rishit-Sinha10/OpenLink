"use client";

import { useState } from "react";

export function RequestAccessForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <p className="font-mono text-[13px] text-ok">
        <span className="select-none text-faint" aria-hidden>
          →
        </span>{" "}
        request received · you&apos;re on the list
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
    >
      <label className="sr-only" htmlFor="access-email">
        Work email
      </label>
      <input
        id="access-email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="h-10 flex-1 rounded border border-line-strong bg-surface px-3 font-mono text-[13px] outline-none transition-colors placeholder:text-faint hover:border-foreground/40 focus:border-foreground"
      />
      <button
        type="submit"
        className="h-10 shrink-0 rounded bg-foreground px-4 font-mono text-[13px] font-medium text-background transition-opacity hover:opacity-85"
      >
        Request access
      </button>
    </form>
  );
}