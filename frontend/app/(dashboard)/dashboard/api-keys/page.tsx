"use client";

import { useEffect, useState } from "react";
import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { createClient } from "@/utils/supabase/client";

interface ApiKeyMetadata {
  id: string;
  name: string;
  prefix: string;
  last4: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function formatDate(value: string | null) {
  if (!value) {
    return "Never";
  }
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyMetadata[]>([]);
  const [name, setName] = useState("");
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) {
          throw new Error("Please sign in again to manage API keys.");
        }
        const response = await fetch(`${API_URL}/api/keys`, {
          headers: { authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error("Unable to load API keys.");
        }
        const body = (await response.json()) as { keys: ApiKeyMetadata[] };
        if (active) {
          setKeys(body.keys);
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
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        throw new Error("Please sign in again to manage API keys.");
      }
      const body = name.trim() ? { name: name.trim() } : {};
      const response = await fetch(`${API_URL}/api/keys`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error("Unable to create an API key.");
      }
      const created = (await response.json()) as { secret: string };
      setNewSecret(created.secret);
      setCopied(false);
      setName("");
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

  async function handleRevoke(id: string) {
    setRevoking(id);
    setError(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        throw new Error("Please sign in again to manage API keys.");
      }
      const response = await fetch(`${API_URL}/api/keys/${id}`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${token}` },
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
        description="Keys for authenticating against the OpenLink gateway. The secret is shown once at creation and stored only as a hash."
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
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Key</th>
                  <th className="px-3 py-2 font-medium">Created</th>
                  <th className="px-3 py-2 font-medium">Last used</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12.5px]">
                {keys.map((key) => {
                  const revoked = Boolean(key.revokedAt);
                  return (
                    <tr
                      key={key.id}
                      className="border-b border-line last:border-0"
                    >
                      <td className="px-3 py-2.5">{key.name}</td>
                      <td className="px-3 py-2.5 text-muted">
                        {key.prefix}...{key.last4}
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
                      <td className="px-3 py-2.5 text-right">
                        {!revoked && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(key.id)}
                            disabled={revoking === key.id}
                            className="inline-flex h-7 items-center gap-1.5 rounded border border-line px-2 text-[11.5px] text-danger transition-colors hover:border-danger/40 hover:bg-danger/10 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                            {revoking === key.id ? "Revoking..." : "Revoke"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!loading && keys.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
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
                      colSpan={6}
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
