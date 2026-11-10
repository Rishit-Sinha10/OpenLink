"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { GithubMark } from "@/component/ui/github-icon";
import { GITHUB_URL } from "@/lib/site";
import { Brand } from "./brand";

const LINKS = [
  { label: "Dashboard", href: "#dashboard" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Providers", href: "#providers" },
  { label: "Quickstart", href: "#quickstart" },
  { label: "Docs", href: "/docs", route: true },
];

const CONTAINER = "mx-auto flex h-full w-full items-center";

const linkClass =
  "rounded-md px-2.5 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 h-12 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className={CONTAINER}>
        <Brand className="shrink-0" />

        <nav
          aria-label="Main navigation"
          className="ml-4 hidden items-center gap-0.5 lg:ml-6 md:flex"
        >
          {LINKS.map((link) =>
            link.route ? (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="hidden size-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink lg:flex"
          >
            <GithubMark className="size-4" aria-hidden />
          </a>
          <Link
            href="/auth"
            className="hidden h-8 items-center rounded-md bg-ink px-3 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 sm:flex"
          >
            Get started
          </Link>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            className="flex size-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink md:hidden"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            <Menu className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.15 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              tabIndex={-1}
            />
            <motion.nav
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="absolute inset-y-0 right-0 flex w-[min(85vw,320px)] flex-col border-l border-line bg-paper p-5"
              initial={{ x: reduce ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : "100%" }}
              transition={{
                duration: reduce ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex size-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink"
                  aria-label="Close navigation menu"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <div className="mt-6 flex flex-col">
                {LINKS.map((link) =>
                  link.route ? (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="border-b border-line py-3.5 text-[15px] font-medium text-ink"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="border-b border-line py-3.5 text-[15px] font-medium text-ink"
                    >
                      {link.label}
                    </a>
                  ),
                )}
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 border-b border-line py-3.5 text-[15px] font-medium text-ink"
                >
                  <GithubMark className="size-4" aria-hidden />
                  GitHub
                </a>
              </div>

              <div className="mt-auto">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                  Open source / MIT
                </p>
                <Link
                  href="/auth"
                  onClick={() => setOpen(false)}
                  className="flex h-10 items-center justify-center rounded-md bg-ink text-[13px] font-medium text-white"
                >
                  Get started
                </Link>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
