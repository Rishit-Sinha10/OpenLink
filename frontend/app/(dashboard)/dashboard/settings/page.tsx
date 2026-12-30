"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, LogOut, RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { API_URL, fetchWithSession, type GatewayConfig } from "@/lib/api";
import { displayName, initials, useUser } from "@/lib/use-user";
import { createClient } from "@/utils/supabase/client";

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "\u2014";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: userLoading } = useUser();
  const [config, setConfig] = useState<GatewayConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const accountName = name ?? displayName(user);

  useEffect(() => {
    let active = true;

    async function load() {
      setConfigLoading(true);
      try {
        const response = await fetchWithSession("/api/gateway/config");
        if (!response.ok) {
          throw new Error("Unable to load gateway configuration.");
        }
        const body = (await response.json()) as GatewayConfig;
        if (active) {
          setConfig(body);
          setConfigError(null);
        }
      } catch (loadError) {
        if (active) {
          setConfigError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load gateway configuration.",
          );
        }
      } finally {
        if (active) {
          setConfigLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [reloadToken]);

  async function saveName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = accountName.trim();
    if (!trimmed) {
      setSaveError("Display name cannot be empty.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setSaveError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        data: { full_name: trimmed },
      });
      if (error) {
        throw new Error(error.message);
      }
      setSaved(true);
    } catch (updateError) {
      setSaveError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/auth");
    router.refresh();
  }

  const metadata = user?.user_metadata as
    { full_name?: unknown; name?: unknown } | undefined;
  const provider =
    typeof user?.app_metadata?.provider === "string"
      ? user.app_metadata.provider
      : "email";

  return (
    <>
      <PageHeader
        path="/dashboard/settings"
        title="Settings"
        description="Your account profile and the gateway defaults that apply to this workspace."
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="min-w-0 rounded border border-line bg-surface">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-medium">Profile</h2>
            <p className="mt-0.5 text-[12px] text-subtle">
              Identity is managed by Supabase Auth.
            </p>
          </div>
          <div className="p-4">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground font-mono text-[12px] font-medium text-background">
                {userLoading ? "\u00b7" : initials(accountName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">
                  {userLoading ? "Loading account..." : accountName}
                </p>
                <p className="truncate font-mono text-[11px] text-subtle">
                  {user?.email ?? "\u2014"}
                </p>
              </div>
            </div>

            <form onSubmit={saveName} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  Display name
                </span>
                <input
                  value={accountName}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSaved(false);
                  }}
                  maxLength={80}
                  disabled={userLoading}
                  className="h-8 w-full rounded border border-line bg-background px-2.5 text-[13px] outline-none transition-colors focus:border-line-strong disabled:opacity-50"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={saving || userLoading}
                  className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-foreground px-3 text-[12px] font-medium text-background transition-colors hover:bg-foreground/85 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      strokeWidth={1.75}
                    />
                  ) : saved ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : null}
                  {saving ? "Saving..." : saved ? "Saved" : "Save profile"}
                </button>
                {saveError && (
                  <span className="text-[12px] text-danger">{saveError}</span>
                )}
              </div>
            </form>

            <dl className="mt-5 grid grid-cols-1 gap-2 border-t border-line pt-4 font-mono text-[11.5px]">
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-subtle">User ID</dt>
                <dd className="min-w-0 max-w-[70%] truncate text-right">
                  {user?.id ?? "\u2014"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-subtle">Sign-in method</dt>
                <dd className="text-right">{provider}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-subtle">Joined</dt>
                <dd className="text-right">{formatDate(user?.created_at)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-subtle">Last sign in</dt>
                <dd className="text-right">
                  {formatDate(user?.last_sign_in_at)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-subtle">Metadata keys</dt>
                <dd className="min-w-0 max-w-[70%] truncate text-right">
                  {metadata
                    ? Object.keys(metadata).join(", ") || "\u2014"
                    : "\u2014"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="min-w-0 space-y-4">
          <section className="min-w-0 rounded border border-line bg-surface">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[13px] font-medium">Gateway defaults</h2>
              <p className="mt-0.5 text-[12px] text-subtle">
                Applied per API key unless a key overrides them.
              </p>
            </div>
            <div className="p-4">
              {configError && (
                <p className="mb-3 rounded border border-danger/30 bg-danger/10 px-3 py-2 font-mono text-[11.5px] text-danger">
                  {configError}
                </p>
              )}
              {configLoading && !config ? (
                <div className="space-y-2">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-background" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-background" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-background" />
                </div>
              ) : config ? (
                <dl className="grid grid-cols-1 gap-2 font-mono text-[11.5px]">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="shrink-0 text-subtle">Rate limit</dt>
                    <dd className="min-w-0 truncate text-right">
                      {config.limits.defaultRateLimitPerMinute} req/min
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="shrink-0 text-subtle">Daily quota</dt>
                    <dd className="min-w-0 truncate text-right">
                      {config.limits.defaultDailyRequestQuota} req/day
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="shrink-0 text-subtle">Persistence</dt>
                    <dd className="min-w-0 truncate text-right">
                      {config.runtime.persistence}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="shrink-0 text-subtle">Rate limit store</dt>
                    <dd className="min-w-0 truncate text-right">
                      {config.runtime.rateLimitStore}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="shrink-0 text-subtle">API base URL</dt>
                    <dd className="min-w-0 max-w-[70%] truncate text-right">
                      {API_URL}
                    </dd>
                  </div>
                </dl>
              ) : null}
              <p className="mt-3 border-t border-line pt-3 text-[11.5px] leading-relaxed text-subtle">
                Defaults are set with gateway environment variables. Per-key
                overrides are managed on{" "}
                <Link
                  href="/dashboard/api-keys"
                  className="text-foreground underline-offset-4 hover:underline"
                >
                  API Keys
                </Link>
                .
              </p>
            </div>
          </section>

          <section className="min-w-0 rounded border border-line bg-surface">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[13px] font-medium">Session</h2>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="min-w-0 font-mono text-[11.5px] break-words text-subtle">
                Signed in as {user?.email ?? "unknown"}
              </p>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded border border-line px-2.5 text-[12px] text-danger transition-colors hover:border-danger/40 hover:bg-danger/10 disabled:opacity-50"
              >
                {signingOut ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.75}
                  />
                ) : (
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
