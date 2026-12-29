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
      className="fixed inset-0 z-50 flex justify-center bg-black/25 p-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-fit w-full max-w-lg overflow-hidden rounded-xl border border-line bg-background shadow-[0_16px_48px_-12px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search docs..."
            className="h-12 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted"
            aria-label="Search documentation"
          />
          <kbd className="shrink-0 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-muted">
            esc
          </kbd>
        </div>

        <ul className="max-h-[min(60vh,400px)] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-[13px] text-muted">
              No results for “{query}”
            </li>
          )}
          {results.map((item, index) => {
            const isGroupStart =
              index === 0 || results[index - 1].group !== item.group;
            const isActive = index === highlight;
            return (
              <li key={item.path}>
                {isGroupStart && (
                  <p className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-muted">
                    {item.group}
                  </p>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => run(item)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[14px] transition-colors ${
                    isActive
                      ? "bg-elevated text-foreground"
                      : "text-secondary"
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="ml-auto truncate font-mono text-[11.5px] text-muted">
                    {item.path}
                  </span>
                  {isActive && (
                    <CornerDownLeft
                      className="h-3.5 w-3.5 shrink-0 text-muted"
                      strokeWidth={2}
                      aria-hidden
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
