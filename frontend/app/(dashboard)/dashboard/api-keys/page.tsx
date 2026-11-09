"use client";

import { Fragment, useEffect, useState } from "react";
import { Check, Copy, KeyRound, Pencil, Trash2, X } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { formatDateTime } from "@/component/usage-format";
import {
  fetchWithSession,
  type ApiKeyListResponse,
  type ApiKeyMetadata,
  type ApiKeyResponse,
  type CreatedApiKey,
  type UsageByApiKey,
} from "@/lib/api";

const EMPTY_USAGE: UsageByApiKey = {
  apiKeyId: "",
  requests: 0,
  errors: 0,
  totalTokens: 0,
  averageLatencyMs: 0,
  lastUsedAt: null,
};

function formatDate(value: string | null) {
  return value ? formatDateTime(value) : "Never";
}

function parseLimit(input: string): number | null | undefined {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 1) {
    return undefined;
  }
  return Math.trunc(value);
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyMetadata[]>([]);
  const [usageByKey, setUsageByKey] = useState<Record<string, UsageByApiKey>>(
    {},
  );
  const [name, setName] = useState("");
  const [rateLimitInput, setRateLimitInput] = useState("");
  const [quotaInput, setQuotaInput] = useState("");
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRateLimit, setEditRateLimit] = useState("");
  const [editQuota, setEditQuota] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [keysResponse, usageResponse] = await Promise.all([
          fetchWithSession("/api/keys"),
          fetchWithSession("/api/usage/by-key"),
        ]);
        if (!keysResponse.ok || !usageResponse.ok) {
          throw new Error("Unable to load API keys.");
        }
        const keysBody = (await keysResponse.json()) as ApiKeyListResponse;
        const usageBody = (await usageResponse.json()) as {
          byApiKey: UsageByApiKey[];
        };
        if (active) {
          setKeys(keysBody.keys);
          setUsageByKey(
            Object.fromEntries(
              usageBody.byApiKey.map((entry) => [entry.apiKeyId, entry]),
            ),
          );
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load API keys.",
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

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {};
      if (name.trim()) {
        body.name = name.trim();
      }
      const rateLimit = parseLimit(rateLimitInput);
      if (rateLimit === undefined) {
        throw new Error("Rate limit must be a positive whole number.");
      }
      if (rateLimit !== null) {
        body.rateLimitPerMinute = rateLimit;
      }
      const quota = parseLimit(quotaInput);
      if (quota === undefined) {
        throw new Error("Daily quota must be a positive whole number.");
      }
      if (quota !== null) {
        body.dailyRequestQuota = quota;
      }
      const response = await fetchWithSession("/api/keys", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error("Unable to create an API key.");
      }
      const created = (await response.json()) as CreatedApiKey;
      setNewSecret(created.secret);
      setCopied(false);
      setName("");
      setRateLimitInput("");
      setQuotaInput("");
      setReloadToken((value) => value + 1);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Unable to create an API key.",
      );
    } finally {
      setCreating(false);
    }
  }

  function startEditing(key: ApiKeyMetadata) {
    setEditingId(key.id);
    setEditRateLimit(key.rateLimitPerMinute?.toString() ?? "");
    setEditQuota(key.dailyRequestQuota?.toString() ?? "");
  }

  async function handleSaveLimits(id: string) {
    const rateLimit = parseLimit(editRateLimit);
    const quota = parseLimit(editQuota);
    if (rateLimit === undefined || quota === undefined) {
      setError("Limits must be positive whole numbers.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const response = await fetchWithSession(`/api/keys/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          rateLimitPerMinute: rateLimit,
          dailyRequestQuota: quota,
        }),
      });
      if (!response.ok) {
        throw new Error("Unable to update this API key.");
      }
      const body = (await response.json()) as ApiKeyResponse;
      setKeys((current) =>
        current.map((key) => (key.id === id ? body.key : key)),
      );
      setEditingId(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update this API key.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRevoke(id: string) {
    setRevoking(id);
    setError(null);
    try {
      const response = await fetchWithSession(`/api/keys/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Unable to revoke this API key.");
      }
      setKeys((current) =>
        current.map((key) =>
          key.id === id
            ? { ...key, revokedAt: new Date().toISOString() }
            : key,
        ),
      );
      if (editingId === id) {
        setEditingId(null);
      }
      setReloadToken((value) => value + 1);
    } catch (revokeError) {
      setError(
        revokeError instanceof Error
          ? revokeError.message
          : "Unable to revoke this API key.",
      );
    } finally {
      setRevoking(null);
    }
  }

  async function copySecret() {
    if (!newSecret) {
      return;
    }
    try {
      await navigator.clipboard.writeText(newSecret);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PageHeader
        path="/dashboard/api-keys"
        title="API Keys"
        description="Keys for authenticating against the OpenLink gateway. Secrets are shown once and stored only as hashes. Requests, errors, and tokens are tracked per key."
      />

      {newSecret && (
        <div className="mb-5 rounded border border-warn/40 bg-warn/10 p-4">
          <p className="text-[13px] font-medium text-foreground">
            Copy your new API key now. You will not be able to see it again.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 overflow-x-auto rounded border border-line bg-surface px-3 py-2 font-mono text-[12px]">
              {newSecret}
            </code>
            <button
              type="button"
              onClick={copySecret}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-surface px-2.5 text-[12px] transition-colors hover:border-line-strong"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() => setNewSecret(null)}
              className="inline-flex h-8 items-center rounded px-2.5 text-[12px] text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="mb-5 flex flex-wrap items-end gap-2 rounded border border-line bg-surface p-4"
      >
        <label className="min-w-[220px] flex-1">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            Key name
          </span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={50}
            placeholder="Production server"
            className="h-8 w-full rounded border border-line bg-background px-2.5 text-[13px] outline-none transition-colors focus:border-line-strong"
          />
        </label>
        <label className="w-[150px]">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            Rate limit / min
          </span>
          <input
            type="number"
            min={1}
            value={rateLimitInput}
            onChange={(event) => setRateLimitInput(event.target.value)}
            placeholder="Default (60)"
            className="h-8 w-full rounded border border-line bg-background px-2.5 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
          />
        </label>
        <label className="w-[150px]">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            Daily quota
          </span>
          <input
            type="number"
            min={1}
            value={quotaInput}
            onChange={(event) => setQuotaInput(event.target.value)}
            placeholder="Default (1000)"
            className="h-8 w-full rounded border border-line bg-background px-2.5 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
          />
        </label>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-foreground px-3 text-[12px] font-medium text-background transition-colors hover:bg-foreground/85 disabled:opacity-50"
        >
          <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
          {creating ? "Creating..." : "Create key"}
        </button>
      </form>

      {error && (
        <p className="mb-4 rounded border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
          {error}
        </p>
      )}

      <section>
        <div className="overflow-hidden rounded border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-left">
              <thead>
                <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Key</th>
                  <th className="px-3 py-2 font-medium">Limits</th>
                  <th className="px-3 py-2 text-right font-medium">Requests</th>
                  <th className="px-3 py-2 text-right font-medium">Errors</th>
                  <th className="px-3 py-2 text-right font-medium">Tokens</th>
                  <th className="px-3 py-2 font-medium">Created</th>
                  <th className="px-3 py-2 font-medium">Last used</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12.5px]">
                {keys.map((key) => {
                  const revoked = Boolean(key.revokedAt);
                  const usage = usageByKey[key.id] ?? EMPTY_USAGE;
                  return (
                    <Fragment key={key.id}>
                      <tr className="border-b border-line">
                        <td className="px-3 py-2.5">{key.name}</td>
                        <td className="px-3 py-2.5 text-muted">
                          {key.prefix}...{key.last4}
                        </td>
                        <td className="px-3 py-2.5 text-muted">
                          {key.rateLimitPerMinute
                            ? `${key.rateLimitPerMinute}/min`
                            : "Default"}
                          <span className="text-faint"> | </span>
                          {key.dailyRequestQuota
                            ? `${key.dailyRequestQuota}/day`
                            : "Default"}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">
                          {usage.requests.toLocaleString()}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right tabular-nums ${
                            usage.errors > 0 ? "text-danger" : "text-muted"
                          }`}
                        >
                          {usage.errors.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-muted">
                          {usage.totalTokens.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-muted tabular-nums">
                          {formatDate(key.createdAt)}
                        </td>
                        <td className="px-3 py-2.5 text-muted tabular-nums">
                          {formatDate(key.lastUsedAt)}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`flex items-center gap-1.5 ${
                              revoked ? "text-danger" : "text-ok"
                            }`}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ background: "currentColor" }}
                              aria-hidden
                            />
                            {revoked ? "Revoked" : "Active"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {!revoked && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    editingId === key.id
                                      ? setEditingId(null)
                                      : startEditing(key)
                                  }
                                  className="inline-flex h-7 items-center gap-1.5 rounded border border-line px-2 text-[11.5px] text-muted transition-colors hover:border-line-strong hover:text-foreground"
                                >
                                  {editingId === key.id ? (
                                    <X className="h-3 w-3" strokeWidth={1.75} />
                                  ) : (
                                    <Pencil
                                      className="h-3 w-3"
                                      strokeWidth={1.75}
                                    />
                                  )}
                                  {editingId === key.id ? "Cancel" : "Edit"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRevoke(key.id)}
                                  disabled={revoking === key.id}
                                  className="inline-flex h-7 items-center gap-1.5 rounded border border-line px-2 text-[11.5px] text-danger transition-colors hover:border-danger/40 hover:bg-danger/10 disabled:opacity-50"
                                >
                                  <Trash2
                                    className="h-3 w-3"
                                    strokeWidth={1.75}
                                  />
                                  {revoking === key.id
                                    ? "Revoking..."
                                    : "Revoke"}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                      {editingId === key.id && (
                        <tr className="border-b border-line bg-background">
                          <td colSpan={10} className="px-3 py-3">
                            <div className="flex flex-wrap items-end gap-2">
                              <label className="w-[160px]">
                                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                                  Rate limit / min
                                </span>
                                <input
                                  type="number"
                                  min={1}
                                  value={editRateLimit}
                                  onChange={(event) =>
                                    setEditRateLimit(event.target.value)
                                  }
                                  placeholder="Default (60)"
                                  className="h-8 w-full rounded border border-line bg-surface px-2.5 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
                                />
                              </label>
                              <label className="w-[160px]">
                                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                                  Daily quota
                                </span>
                                <input
                                  type="number"
                                  min={1}
                                  value={editQuota}
                                  onChange={(event) =>
                                    setEditQuota(event.target.value)
                                  }
                                  placeholder="Default (1000)"
                                  className="h-8 w-full rounded border border-line bg-surface px-2.5 font-mono text-[12px] outline-none transition-colors focus:border-line-strong"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => handleSaveLimits(key.id)}
                                disabled={saving}
                                className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-foreground px-3 text-[12px] font-medium text-background transition-colors hover:bg-foreground/85 disabled:opacity-50"
                              >
                                {saving ? "Saving..." : "Save limits"}
                              </button>
                              <span className="pb-2 font-mono text-[11px] text-subtle">
                                Leave blank to use gateway defaults.
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {!loading && keys.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-3 py-10 text-center text-[12.5px] text-subtle"
                    >
                      No API keys yet. Create one to authenticate gateway
                      requests.
                    </td>
                  </tr>
                )}
                {loading && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-3 py-10 text-center text-[12.5px] text-subtle"
                    >
                      Loading API keys...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
