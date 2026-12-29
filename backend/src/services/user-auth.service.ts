import { logger } from "../utils/logger.js";

export type VerifyUser = (accessToken: string) => Promise<string | null>;

export interface SupabaseAuthOptions {
  url?: string | undefined;
  anonKey?: string | undefined;
  fetchImpl?: typeof fetch;
}

/**
 * Reads unverified claims from a JWT for diagnostics only (never for auth).
 * Used to tell an expired token apart from one issued by another project.
 */
function describeToken(token: string): Record<string, unknown> {
  const segment = token.split(".")[1];
  if (!segment) {
    return { tokenShape: "not-a-jwt" };
  }
  try {
    const payload = JSON.parse(
      Buffer.from(segment, "base64url").toString("utf8"),
    ) as { iss?: unknown; exp?: unknown; aud?: unknown };
    const exp = typeof payload.exp === "number" ? payload.exp : null;
    return {
      issuer: typeof payload.iss === "string" ? payload.iss : null,
      audience: typeof payload.aud === "string" ? payload.aud : null,
      expired: exp === null ? null : exp * 1000 < Date.now(),
    };
  } catch {
    return { tokenShape: "unreadable-jwt" };
  }
}

export const createSupabaseUserVerifier = ({
  url,
  anonKey,
  fetchImpl = fetch,
}: SupabaseAuthOptions): VerifyUser => {
  const baseUrl = url?.trim().replace(/\/$/, "");
  const key = anonKey?.trim();

  if (!baseUrl || !key) {
    logger.error("supabase_auth_not_configured", {
      missing: [
        !baseUrl ? "SUPABASE_URL" : null,
        !key ? "SUPABASE_ANON_KEY" : null,
      ].filter(Boolean),
      hint: "Every authenticated request will return 401 until the backend is restarted with a .env that defines these values.",
    });
  }

  return async (accessToken: string): Promise<string | null> => {
    if (!baseUrl || !key || !accessToken) {
      return null;
    }
    try {
      const response = await fetchImpl(`${baseUrl}/auth/v1/user`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!response.ok) {
        // 4xx from Supabase means the token itself is invalid or expired,
        // which is a normal client condition. Server-side failures are not.
        if (response.status >= 500 || response.status === 429) {
          logger.error("supabase_auth_verification_failed", {
            status: response.status,
          });
        } else {
          logger.info("supabase_auth_token_rejected", {
            status: response.status,
            ...describeToken(accessToken),
            expectedIssuer: baseUrl,
          });
        }
        return null;
      }
      const body = (await response.json()) as { id?: unknown };
      return typeof body.id === "string" ? body.id : null;
    } catch (error) {
      logger.error("supabase_auth_unreachable", {
        message: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  };
};
