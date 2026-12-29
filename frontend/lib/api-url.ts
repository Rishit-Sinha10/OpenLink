const DEFAULT_API_URL = "http://localhost:4000";

/**
 * Normalizes NEXT_PUBLIC_API_URL to the backend origin.
 *
 * Accepts either "https://host" or "https://host/api" (with or without a
 * trailing slash), because every request path already includes the "/api"
 * prefix (for example "/api/usage/summary"). Without this, a base URL that
 * ends in "/api" produces requests like "https://host/api/api/usage/summary".
 */
export function normalizeApiBaseUrl(raw: string | undefined): string {
  const value = (raw?.trim() || DEFAULT_API_URL).replace(/\/+$/, "");
  return value.replace(/\/api$/i, "");
}

export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL,
);
