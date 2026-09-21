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
      hint: item.href === "/" ? "/" : item.href,
      icon: item.icon,
      run: () => router.push(item.href),
    }));
    const links = FOOTER_LINKS.map<PaletteItem>((link) => ({
      id: link.label,
      group: "External",
      label: link.label,
      hint: link.external ? "external" : link.href,
      icon: link.icon,
      run: () => {
        if (link.external) window.open(link.href, "_blank", "noopener,noreferrer");
        else router.push(link.href);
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
    const t = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  function run(item: PaletteItem) {
    item.run();
    onOpenChange(false);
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
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex justify-center bg-foreground/20 p-4 md:pt-[15vh]"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="h-fit w-full max-w-xl overflow-hidden rounded-md border border-line-strong bg-surface shadow-[0_20px_50px_rgba(0,0,0,0.14)]"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
            }}
            onKeyDown={onInputKey}
            placeholder="Search pages…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-faint"
            aria-label="Search pages"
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
            const Icon = item.icon;
            const isGroupStart =
              index === 0 || results[index - 1].group !== item.group;
            return (
              <li key={item.id} className={isGroupStart ? "mt-1.5" : ""}>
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
                  <Icon className="h-[15px] w-[15px] shrink-0" strokeWidth={1.75} />
                  <span className="font-medium">{item.label}</span>
                  <span
                    className={`ml-auto font-mono text-[10px] ${
                      index === highlight ? "text-background/70" : "text-faint"
                    }`}
                  >
                    {item.hint}
                  </span>
                  {index === highlight && (
                    <CornerDownLeft className="h-3 w-3 shrink-0" strokeWidth={2} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}