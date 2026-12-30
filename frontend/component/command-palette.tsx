"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search } from "lucide-react";
import { ALL_NAV_ITEMS, FOOTER_LINKS } from "./nav";

type PaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  run: () => void;
};

export function CommandPalette({ open, onOpenChange }: PaletteProps) {
  const router = useRouter();

  const items = useMemo<PaletteItem[]>(() => {
    const nav = ALL_NAV_ITEMS.map<PaletteItem>((item) => ({
      id: item.href,
      group: "Pages",
      label: item.label,
      hint: item.href,
      icon: item.icon,
      run: () => router.push(item.href),
    }));
    const links = FOOTER_LINKS.map<PaletteItem>((link) => ({
      id: link.label,
      group: "Links",
      label: link.label,
      hint: link.external ? "external" : link.href,
      icon: link.icon,
      run: () => {
        if (link.external) {
          window.open(link.href, "_blank", "noopener,noreferrer");
        } else {
          router.push(link.href);
        }
      },
    }));
    return [...nav, ...links];
  }, [router]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  return (
    <AnimatePresence>
      {open && <PaletteOverlay items={items} onOpenChange={onOpenChange} />}
    </AnimatePresence>
  );
}

function PaletteOverlay({
  items,
  onOpenChange,
}: {
  items: PaletteItem[];
  onOpenChange: (open: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(timer);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  function run(item: PaletteItem) {
    item.run();
    onOpenChange(false);
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[highlight];
      if (item) run(item);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search pages and commands"
    >
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[0_24px_60px_-12px_rgba(10,10,10,0.28)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search
            className="size-4 shrink-0 text-ink-subtle"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            onKeyDown={onInputKey}
            placeholder={"Search pages and links\u2026"}
            className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-subtle"
            aria-label="Search pages and links"
          />
          <kbd className="rounded-md border border-line bg-paper-soft px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
            esc
          </kbd>
        </div>

        <ul className="max-h-[340px] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-8 text-center font-mono text-[12px] text-ink-subtle">
              No results for &ldquo;{query}&rdquo;
            </li>
          )}
          {results.map((item, index) => {
            const Icon = item.icon;
            const isGroupStart =
              index === 0 || results[index - 1]?.group !== item.group;
            const highlighted = index === highlight;
            return (
              <li key={item.id} className={isGroupStart ? "mt-2 first:mt-0" : ""}>
                {isGroupStart && (
                  <p className="px-2.5 pt-2 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-ink-subtle uppercase">
                    {item.group}
                  </p>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                    highlighted
                      ? "bg-forest-soft text-forest"
                      : "text-ink hover:bg-paper-soft"
                  }`}
                >
                  <Icon
                    className="size-4 shrink-0"
                    strokeWidth={highlighted ? 2 : 1.75}
                  />
                  <span className="truncate font-medium">{item.label}</span>
                  <span
                    className={`ml-auto truncate font-mono text-[10.5px] ${
                      highlighted ? "text-forest/70" : "text-ink-subtle"
                    }`}
                  >
                    {item.hint}
                  </span>
                  {highlighted && (
                    <CornerDownLeft
                      className="size-3.5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-4 border-t border-line bg-paper-soft/60 px-4 py-2 font-mono text-[10px] text-ink-subtle">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-line bg-surface px-1 py-px">
              &uarr;
            </kbd>
            <kbd className="rounded border border-line bg-surface px-1 py-px">
              &darr;
            </kbd>
            navigate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-line bg-surface px-1 py-px">
              &crarr;
            </kbd>
            open
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5">
            <kbd className="rounded border border-line bg-surface px-1 py-px">
              esc
            </kbd>
            close
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
