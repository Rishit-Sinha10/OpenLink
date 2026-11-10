"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Cpu, RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { fetchWithSession, type GatewayConfig } from "@/lib/api";

export default function ModelsPage() {
  const [config, setConfig] = useState<GatewayConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const response = await fetchWithSession("/api/gateway/config");
        if (!response.ok) {
          throw new Error("Unable to load the model catalog.");
        }
        const body = (await response.json()) as GatewayConfig;
        if (active) {
          setConfig(body);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load the model catalog.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [reloadToken]);

  async function copySnippet(provider: string) {
    const snippet = JSON.stringify(
      { prompt: "Explain the TCP three-way handshake.", provider },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(provider);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  const models = config?.models ?? [];
  const providerById = new Map(
    (config?.providers ?? []).map((provider) => [provider.id, provider]),
  );

  return (
    <>
      <PageHeader
        path="/dashboard/models"
        title="Models"
        description="Models currently exposed by the gateway. The model is resolved from the provider configuration, not passed in the request body."
      >
        <button
          type="button"
          onClick={() => setReloadToken((value) => value + 1)}
          className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-surface px-2.5 text-[12px] transition-colors hover:border-line-strong"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Refresh
        </button>
      </PageHeader>

      {error && (
        <p className="mb-4 rounded border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
          {error}
        </p>
      )}

      <div className="mb-5 rounded border border-line bg-surface px-4 py-3">
        <p className="text-[12.5px] text-muted">
          Send <code className="font-mono text-[11.5px]">provider</code> in the
          request body. Override a model on the gateway with{" "}
          <code className="font-mono text-[11.5px]">GEMINI_MODEL</code> or{" "}
          <code className="font-mono text-[11.5px]">SARVAM_MODEL</code>.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {loading &&
          models.length === 0 &&
          Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-[164px] animate-pulse rounded border border-line bg-surface"
            />
          ))}

        {models.map((model) => {
          const provider = providerById.get(model.provider);
          return (
            <article
              key={`${model.provider}-${model.id}`}
              className="rounded border border-line bg-surface"
            >
              <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded border border-line bg-background">
                    <Cpu className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h2 className="text-[13px] font-medium">{model.label}</h2>
                    <p className="font-mono text-[10.5px] text-subtle">
                      {provider?.name ?? model.provider}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded border border-line px-2 py-1 font-mono text-[10.5px] ${
                    provider?.configured ? "text-ok" : "text-warn"
                  }`}
                >
                  {provider?.configured ? "Available" : "Needs key"}
                </span>
              </div>

              <div className="space-y-2.5 px-4 py-3 font-mono text-[11.5px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-subtle">Request value</span>
                  <code className="rounded bg-background px-1.5 py-0.5">
                    {model.provider}
                  </code>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-subtle">Model ID</span>
                  <span className="truncate">{model.id}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-subtle">Default</span>
                  <span>{model.isDefault ? "Yes" : "No"}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => copySnippet(model.provider)}
                  className="inline-flex h-7 items-center gap-1.5 rounded border border-line px-2 text-[11.5px] text-muted transition-colors hover:border-line-strong hover:text-foreground"
                >
                  {copied === model.provider ? (
                    <Check className="h-3 w-3" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3 w-3" strokeWidth={1.75} />
                  )}
                  {copied === model.provider ? "Copied" : "Copy request"}
                </button>
                <Link
                  href="/dashboard/playground"
                  className="text-[11.5px] text-muted underline-offset-4 hover:text-foreground hover:underline"
                >
                  Try in playground
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <section className="mt-8 overflow-hidden rounded border border-line bg-surface">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-[13px] font-medium">Resolution order</h2>
          <p className="mt-0.5 text-[12px] text-subtle">
            How OpenLink chooses the model for a request.
          </p>
        </div>
        <ol className="divide-y divide-line">
          {[
            "Read the provider field from POST /api/v1/generate.",
            "Look up the provider in the gateway registry.",
            "Use the provider model from the environment, falling back to the built-in default.",
            "Record provider, model, status, and latency in the request ledger.",
          ].map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-3 px-4 py-2.5 text-[12.5px] text-muted"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[10px] text-subtle">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
