"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/component/page-header";
import { ProviderMark } from "@/component/provider-mark";
import { API_URL } from "@/lib/api";

const PROVIDERS = [
  { value: "gemini", label: "Gemini" },
  { value: "sarvam", label: "Sarvam" },
] as const;

type Provider = (typeof PROVIDERS)[number]["value"];

interface GenerateResult {
  provider: string;
  model: string;
  content: string;
}

interface RunMeta {
  status: number;
  requestId: string | null;
  latencyMs: number;
}

export default function PlaygroundPage() {
  const [provider, setProvider] = useState<Provider>("sarvam");
  const [prompt, setPrompt] = useState(
    "Explain the TCP three-way handshake in three sentences.",
  );
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [meta, setMeta] = useState<RunMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const requestPreview = JSON.stringify(
    {
      prompt: prompt || "Your prompt",
      provider,
    },
    null,
    2,
  );

  async function run() {
    if (!apiKey.trim()) {
      setError("Add an API key before running a request.");
      return;
    }
    if (!prompt.trim()) {
      setError("Enter a prompt before running a request.");
      return;
    }
    setRunning(true);
    setError(null);
    setResult(null);
    setMeta(null);
    setCopied(false);

    const startedAt = performance.now();
    try {
      const response = await fetch(`${API_URL}/api/v1/generate`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({ prompt: prompt.trim(), provider }),
      });
      const latencyMs = Math.round(performance.now() - startedAt);
      const requestId = response.headers.get("x-request-id");
      const body = (await response.json()) as
        GenerateResult | { error?: { code?: string; message?: string } };

      setMeta({ status: response.status, requestId, latencyMs });

      if (!response.ok || !("content" in body)) {
        const apiError =
          "error" in body && body.error
            ? `${body.error.code ?? "REQUEST_FAILED"}: ${
                body.error.message ?? "Request failed"
              }`
            : "Request failed";
        setError(apiError);
        return;
      }
      setResult(body);
    } catch (runError) {
      setError(
        runError instanceof Error
          ? runError.message
          : "Unable to reach the gateway.",
      );
    } finally {
      setRunning(false);
    }
  }

  async function copyResponse() {
    if (!result) {
      return;
    }
    try {
      await navigator.clipboard.writeText(result.content);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handlePromptKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (!running) {
        run();
      }
    }
  }

  return (
    <>
      <PageHeader
        path="/dashboard/playground"
        title="API Playground"
        description="Compose a request and run it against any connected provider. Requests are authenticated with your API key and recorded in the ledger."
      >
        <Link
          href="/dashboard/api-keys"
          className="inline-flex h-8 items-center rounded border border-line bg-surface px-2.5 text-[12px] transition-colors hover:border-line-strong"
        >
          Manage keys
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="min-w-0 rounded border border-line bg-surface">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-medium">Request</h2>
            <p className="mt-0.5 font-mono text-[11px] text-subtle">
              POST /api/v1/generate
            </p>
          </div>
          <div className="space-y-4 p-4">
            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                API key
              </span>
              <div className="flex items-center gap-2">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="ol_live_..."
                  autoComplete="off"
                  spellCheck={false}
                  className="h-8 min-w-0 flex-1 rounded border border-line bg-background px-2.5 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((value) => !value)}
                  className="inline-flex h-8 items-center rounded border border-line px-2 text-subtle transition-colors hover:border-line-strong hover:text-foreground"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? (
                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </button>
              </div>
              <span className="mt-1 block font-mono text-[10px] text-faint">
                Never stored. The secret is sent directly to the gateway.
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                Provider
              </span>
              <div className="relative">
                <ProviderMark
                  provider={provider}
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-forest"
                />
                <select
                  value={provider}
                  onChange={(event) =>
                    setProvider(event.target.value as Provider)
                  }
                  className="h-8 w-full rounded border border-line bg-background pr-2.5 pl-8 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
                >
                  {PROVIDERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                Prompt
              </span>
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={handlePromptKeyDown}
                rows={6}
                className="w-full resize-y rounded border border-line bg-background px-2.5 py-2 text-[13px] leading-relaxed outline-none transition-colors focus:border-line-strong"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={run}
                disabled={running}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-foreground px-3 text-[12px] font-medium text-background transition-colors hover:bg-foreground/85 disabled:opacity-50"
              >
                {running ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.75}
                  />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {running ? "Running..." : "Run request"}
              </button>
              <span className="font-mono text-[10px] text-faint">
                Ctrl/Cmd + Enter
              </span>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setMeta(null);
                  setError(null);
                }}
                className="ml-auto inline-flex h-8 items-center gap-1.5 rounded px-2 text-[12px] text-muted transition-colors hover:bg-background hover:text-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Clear
              </button>
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                Request body
              </p>
              <pre className="w-full min-w-0 overflow-x-auto rounded border border-line bg-background p-3 font-mono text-[11.5px] leading-relaxed text-muted">
                {requestPreview}
              </pre>
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <h2 className="text-[13px] font-medium">Response</h2>
              <p className="mt-0.5 font-mono text-[11px] text-subtle">
                Normalized OpenLink response
              </p>
            </div>
            {result && (
              <button
                type="button"
                onClick={copyResponse}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-line px-2 text-[11.5px] transition-colors hover:border-line-strong"
              >
                {copied ? (
                  <Check className="h-3 w-3" strokeWidth={1.75} />
                ) : (
                  <Copy className="h-3 w-3" strokeWidth={1.75} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
          <div className="p-4">
            {meta && (
              <div className="mb-3 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                <span
                  className={`rounded border border-line px-2 py-1 ${
                    meta.status < 400 ? "text-ok" : "text-danger"
                  }`}
                >
                  {meta.status}
                </span>
                {result && (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded border border-line px-2 py-1 text-muted">
                      <ProviderMark
                        provider={result.provider}
                        className="size-3.5 text-forest"
                      />
                      {result.provider}
                    </span>
                    <span className="rounded border border-line px-2 py-1 text-muted">
                      {result.model}
                    </span>
                  </>
                )}
                <span className="rounded border border-line px-2 py-1 text-muted">
                  {meta.latencyMs}ms
                </span>
                {meta.requestId && (
                  <span
                    className="min-w-0 max-w-full truncate rounded border border-line px-2 py-1 text-subtle"
                    title={meta.requestId}
                  >
                    {meta.requestId}
                  </span>
                )}
              </div>
            )}

            {error && (
              <div className="rounded border border-danger/30 bg-danger/10 px-3 py-2 font-mono text-[12px] text-danger">
                {error}
              </div>
            )}

            {result && (
              <pre className="min-h-[220px] whitespace-pre-wrap break-words rounded border border-line bg-background p-3 font-mono text-[12.5px] leading-relaxed">
                {result.content}
              </pre>
            )}

            {!result && !error && (
              <div className="flex min-h-[220px] items-center justify-center rounded border border-dashed border-line-strong bg-background px-4 text-center">
                <p className="font-mono text-[12px] text-subtle">
                  {running
                    ? "Waiting for the provider..."
                    : "Run a request to see the normalized response."}
                </p>
              </div>
            )}

            {meta?.requestId && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[11px] text-subtle">
                <span>Request recorded in the ledger.</span>
                <Link
                  href="/dashboard/requests"
                  className="text-foreground underline-offset-4 hover:underline"
                >
                  View requests
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
