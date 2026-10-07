"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { DOC_TREE } from "@/app/docs/index";

const GROUPS = DOC_TREE.map((group) => ({
  label: group.label,
  items: group.items.filter((item) => !item.external),
})).filter((group) => group.items.length > 0);

type PageResult = { group: string; label: string; path: string };

export function DocsPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);

  const results = useMemo<PageResult[]>(() => {
    const flat: PageResult[] = GROUPS.flatMap((group) =>
      group.items.map((item) => ({ group: group.label, ...item })),
    );
    const q = query.trim().toLowerCase();
    if (!q) return flat;
    return flat.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [query]);

  function run(item: PageResult) {
    router.push(item.path);
    onClose();
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[highlight];
      if (item) run(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-foreground/20 p-4 md:pt-[15vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-fit w-full max-w-xl overflow-hidden rounded border border-line-strong bg-surface shadow-[0_20px_50px_rgba(0,0,0,0.14)]"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-subtle" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search documentation…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-faint"
            aria-label="Search documentation"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">
            esc
          </kbd>
        </div>

        <ul className="max-h-72 overflow-y-auto p-1.5">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center font-mono text-xs text-subtle">
              No results for “{query}”
            </li>
          )}
          {results.map((item, index) => {
            const isGroupStart =
              index === 0 || results[index - 1].group !== item.group;
            return (
              <li key={item.path} className={isGroupStart ? "mt-1.5" : ""}>
                {isGroupStart && (
                  <p className="px-2 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                    {item.group}
                  </p>
                )}
                <button
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-left text-[13px] ${
                    index === highlight
                      ? "bg-foreground text-background"
                      : "text-foreground"
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  <span
                    className={`ml-auto font-mono text-[10px] ${
                      index === highlight ? "text-background/70" : "text-faint"
                    }`}
                  >
                    {item.path}
                  </span>
                  {index === highlight && (
                    <CornerDownLeft
                      className="h-3 w-3 shrink-0"
                      strokeWidth={2}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}