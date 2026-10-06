"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const COMMAND = `curl -X POST https://api.openlink.dev/v1/chat \\
    -H "x-api-key: sk_live_openlink_ZQ3x_…" \\
    -d '{"model":"auto","messages":[{"role":"user","content":"मेरे ईमेल का सारांश दो"}]}'`;

const RESPONSE = ["200 OK", "claude-sonnet", "382 ms", "₹0.0042", "in-1"];

export function HeroRequest() {
  const reduce = useReducedMotion();
  const [len, setLen] = useState(() => (reduce ? COMMAND.length : 0));
  const [done, setDone] = useState(() => !!reduce);

  useEffect(() => {
    if (reduce) return;
    let i = 0;
    const iv = window.setInterval(() => {
      i += 1;
      setLen(i);
      if (i >= COMMAND.length) {
        window.clearInterval(iv);
        window.setTimeout(() => setDone(true), 600);
      }
    }, 26);
    return () => window.clearInterval(iv);
  }, [reduce]);

  const typing = len < COMMAND.length;

  return (
    <div className="overflow-hidden rounded bg-foreground text-[12.5px] leading-relaxed text-neutral-300 md:text-[13px]">
      <pre className="px-4 py-4 md:px-5 md:py-4">
        <span className="select-none text-faint">$ </span>
        {COMMAND.slice(0, len)}
        {typing && (
          <span
            className="ml-0.5 inline-block h-[13px] w-[7px] translate-y-[1px] animate-pulse bg-neutral-300 align-baseline"
            aria-hidden
          />
        )}
      </pre>
      <div
        className={`flex items-center gap-5 border-t border-white/10 px-4 py-3 font-mono text-[11.5px] transition-opacity duration-900 md:px-5 ${
          done ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="select-none text-faint" aria-hidden>
          →
        </span>
        <span className="font-medium text-ok">{RESPONSE[0]}</span>
        {RESPONSE.slice(1).map((part) => (
          <span key={part} className="hidden text-neutral-300 sm:inline">
            {part}
          </span>
        ))}
      </div>
    </div>
  );
}