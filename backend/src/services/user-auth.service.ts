export type VerifyUser = (accessToken: string) => Promise<string | null>;

export interface SupabaseAuthOptions {
  url?: string | undefined;
  anonKey?: string | undefined;
  fetchImpl?: typeof fetch;
}

export const createSupabaseUserVerifier = ({
  url,
  anonKey,
  fetchImpl = fetch,
}: SupabaseAuthOptions): VerifyUser => {
  const baseUrl = url?.trim().replace(/\/$/, "");
  const key = anonKey?.trim();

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
        return null;
      }
      const body = (await response.json()) as { id?: unknown };
      return typeof body.id === "string" ? body.id : null;
    } catch {
      return null;
    }
  };
};
