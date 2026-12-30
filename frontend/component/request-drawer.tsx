"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, X } from "lucide-react";
import type { RequestRecord } from "@/lib/api";
import { ProviderIcon } from "./dashboard/provider-mark";
import {
  formatDateTime,
  providerLabel,
  statusLabel,
  statusTextClass,
} from "./usage-format";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 py-2">
      <dt className="font-mono text-[10px] tracking-[0.1em] text-ink-subtle uppercase">
        {label}
      </dt>
      <dd className="font-mono text-[12px] break-all text-ink">{value}</dd>
    </div>
  );
}

function CopyJsonButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink px-3 text-[12.5px] font-medium text-background transition-colors hover:bg-ink/85"
    >
      {copied ? (
        <>
          <Check className="size-3.5" strokeWidth={2} aria-hidden /> Copied
        </>
      ) : (
        <>
          <Copy className="size-3.5" strokeWidth={1.75} aria-hidden /> Copy JSON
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
            className="fixed inset-0 z-40 bg-black/40"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[540px] flex-col border-l border-line bg-surface"
            role="dialog"
            aria-modal="true"
            aria-label="Request details"
          >
            <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-ink">
                  Request Details
                </h2>
                <span className="truncate rounded-md bg-paper-soft px-1.5 py-0.5 font-mono text-[10.5px] text-ink-muted">
                  {row.requestId.slice(0, 13)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink"
                aria-label="Close request details"
              >
                <X className="size-4" strokeWidth={1.75} aria-hidden />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <p className="mb-4 font-mono text-[11px] text-ink-subtle">
                <span className="text-ink-subtle/70" aria-hidden>
                  &gt;{" "}
                </span>
                POST {row.endpoint}
                <span className="mx-2 text-ink-subtle/50" aria-hidden>
                  |
                </span>
                <span className={statusTextClass(row.status)}>
                  {row.status} {statusLabel(row.status)}
                </span>
              </p>

              <dl className="grid grid-cols-1 gap-x-5 min-[420px]:grid-cols-2">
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
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <ProviderIcon
                        provider={row.provider}
                        className="size-3.5 text-forest"
                      />
                      {providerLabel(row.provider)}
                    </span>
                  }
                />
                <Field label="Model" value={row.model ?? "—"} />
                <Field label="Latency" value={`${row.latencyMs} ms`} />
                <Field
                  label="Tokens"
                  value={
                    row.totalTokens === null
                      ? "—"
                      : row.totalTokens.toLocaleString()
                  }
                />
                <Field label="Error Code" value={row.errorCode ?? "—"} />
                <Field label="Timestamp" value={formatDateTime(row.createdAt)} />
                <Field label="API Key ID" value={row.apiKeyId} />
                <Field label="User ID" value={row.userId} />
              </dl>

              <div className="mt-5">
                <div className="overflow-hidden rounded-lg bg-code text-neutral-300">
                  <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-200">
                      LEDGER
                    </span>
                    <span className="truncate font-mono text-[11px] text-neutral-200">
                      {row.requestId}
                    </span>
                    <span className="ml-auto font-mono text-[11px] text-neutral-200">
                      {row.status}
                    </span>
                  </div>
                  <pre className="max-h-56 overflow-auto p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre text-neutral-300">
                    {JSON.stringify(row, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-line px-4 py-3 sm:px-5">
              <CopyJsonButton
                key={row.requestId}
                value={JSON.stringify(row, null, 2)}
              />
              <Link
                href="/dashboard/requests"
                onClick={onClose}
                className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-[12.5px] font-medium text-ink transition-colors hover:bg-paper-soft"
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
