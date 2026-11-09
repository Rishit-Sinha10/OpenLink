"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, X } from "lucide-react";
import type { RequestRecord } from "@/lib/api";
import {
  formatDateTime,
  providerLabel,
  statusLabel,
  statusTextClass,
} from "./usage-format";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-1.5">
      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
        {label}
      </dt>
      <dd className="break-all font-mono text-[12px]">{value}</dd>
    </div>
  );
}

function CopyJsonButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded bg-foreground font-mono text-[12px] text-background transition-opacity hover:opacity-85"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={2} /> Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} /> Copy JSON
        </>
      )}
    </button>
  );
}

export function RequestDrawer({
  row,
  onClose,
}: {
  row: RequestRecord | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!row) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [row, onClose]);

  return (
    <AnimatePresence>
      {row && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-foreground/25"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[560px] flex-col border-l border-line bg-surface"
            role="dialog"
            aria-modal="true"
            aria-label="Request details"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-medium">Request Details</h2>
                <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                  {row.requestId.slice(0, 13)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="rounded p-1.5 text-subtle transition-colors hover:bg-neutral-100 hover:text-foreground"
                aria-label="Close request details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <p className="mb-4 font-mono text-[11px] text-subtle">
                <span className="text-faint" aria-hidden>
                  &gt;{" "}
                </span>
                POST {row.endpoint}
                <span className="mx-2 text-faint" aria-hidden>
                  |
                </span>
                <span className={statusTextClass(row.status)}>
                  {row.status} {statusLabel(row.status)}
                </span>
              </p>

              <dl className="grid grid-cols-2 gap-x-4">
                <Field label="Request ID" value={row.requestId} />
                <Field
                  label="Status"
                  value={
                    <span className={statusTextClass(row.status)}>
                      {row.status} {statusLabel(row.status)}
                    </span>
                  }
                />
                <Field
                  label="Provider"
                  value={providerLabel(row.provider)}
                />
                <Field label="Model" value={row.model ?? "\u2014"} />
                <Field label="Latency" value={`${row.latencyMs} ms`} />
                <Field
                  label="Tokens"
                  value={
                    row.totalTokens === null
                      ? "\u2014"
                      : row.totalTokens.toLocaleString()
                  }
                />
                <Field
                  label="Error Code"
                  value={row.errorCode ?? "\u2014"}
                />
                <Field label="Timestamp" value={formatDateTime(row.createdAt)} />
                <Field label="API Key ID" value={row.apiKeyId} />
                <Field label="User ID" value={row.userId} />
              </dl>

              <div className="mt-5">
                <div className="overflow-hidden rounded bg-foreground text-neutral-300">
                  <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-200">
                      LEDGER
                    </span>
                    <span className="font-mono text-[11px] text-neutral-200">
                      {row.requestId}
                    </span>
                    <span
                      className={`ml-auto font-mono text-[11px] ${statusTextClass(
                        row.status,
                      )}`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <pre className="max-h-56 overflow-auto p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre text-neutral-300">
                    {JSON.stringify(row, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-line px-4 py-3">
              <CopyJsonButton
                key={row.requestId}
                value={JSON.stringify(row, null, 2)}
              />
              <Link
                href="/dashboard/requests"
                onClick={onClose}
                className="flex h-8 flex-1 items-center justify-center rounded border border-line font-mono text-[12px] text-muted transition-colors hover:bg-neutral-100 hover:text-foreground"
              >
                View full ledger
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
