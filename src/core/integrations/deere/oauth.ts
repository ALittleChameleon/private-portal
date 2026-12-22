import "server-only";
import { z } from "zod";
import { database } from "../../database";
import { decrypt, encrypt } from "../encryption";
import type { DeereConfig } from "./config";

const PROVIDER = "deere";
/** Read-only access to equipment, plus the refresh token that keeps it alive. */
const SCOPE = "eq1 offline_access";
/** Renew a little early so a token never expires halfway through a request. */
const MARGIN_MS = 5 * 60_000;
export const TIMEOUT_MS = 15_000;

const tokenSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1).optional(),
  expires_in: z.number().positive(),
});
type Tokens = z.infer<typeof tokenSchema>;

class TokenError extends Error {
  constructor(readonly code: string) {
    super(`John Deere rejected the token request: ${code}`);
  }
}

/** Where an administrator signs in to John Deere to authorize the portal. */
export function authorizationUrl(config: DeereConfig, state: string): URL {
  const url = new URL(`${config.DEERE_OAUTH_URL}/authorize`);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: config.DEERE_CLIENT_ID,
    redirect_uri: config.DEERE_REDIRECT_URI,
    scope: SCOPE,
    state,
  }).toString();
  return url;
}

async function requestTokens(config: DeereConfig, body: Record<string, string>): Promise<Tokens> {
  const { DEERE_CLIENT_ID: id, DEERE_CLIENT_SECRET: secret } = config;
  const response = await fetch(`${config.DEERE_OAUTH_URL}/token`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${Buffer.from(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`).toString("base64")}`,
    },
    body: new URLSearchParams(body),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const answer: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = z.object({ error: z.string() }).safeParse(answer);
    throw new TokenError(error.data?.error ?? `HTTP ${response.status}`);
  }
  return tokenSchema.parse(answer);
}

const expiration = (tokens: Tokens) => new Date(Date.now() + tokens.expires_in * 1000);

/** Exchanges the code John Deere sent back and stores the access, encrypted. */
export async function connect(config: DeereConfig, code: string, userId: string) {
  const tokens = await requestTokens(config, {
    grant_type: "authorization_code",
    code,
    redirect_uri: config.DEERE_REDIRECT_URI,
  });
  if (!tokens.refresh_token) throw new TokenError("no refresh token");

  const key = config.DEERE_TOKEN_KEY;
  await database()`
    insert into core.integration_credential
      (provider, refresh_token, access_token, access_token_expires_at, connected_by)
    values (
      ${PROVIDER}, ${encrypt(tokens.refresh_token, key)}, ${encrypt(tokens.access_token, key)},
      ${expiration(tokens)}, ${userId}
    )
    on conflict (provider) do update set
      refresh_token = excluded.refresh_token,
      access_token = excluded.access_token,
      access_token_expires_at = excluded.access_token_expires_at,
      connected_by = excluded.connected_by,
      connected_at = now()
  `;
}

/**
 * A valid access token, renewed when needed, or null if someone has to connect
 * again. `rejected` is a token John Deere just refused, to force a new one.
 */
export async function accessToken(config: DeereConfig, rejected?: string): Promise<string | null> {
  const key = config.DEERE_TOKEN_KEY;
  return database().begin(async (sql) => {
    // Locked: each renewal may replace the refresh token, so they go one at a time.
    const [row] = await sql<{ refresh: string; access: string; expiresAt: Date }[]>`
      select refresh_token as refresh, access_token as access,
        access_token_expires_at as "expiresAt"
      from core.integration_credential
      where provider = ${PROVIDER}
      for update
    `;
    if (!row) return null;

    let stored: { refresh: string; access: string };
    try {
      stored = { refresh: decrypt(row.refresh, key), access: decrypt(row.access, key) };
    } catch {
      console.error("The stored John Deere access cannot be read: DEERE_TOKEN_KEY changed.");
      return null;
    }
    const fresh = row.expiresAt.getTime() - MARGIN_MS > Date.now();
    if (fresh && stored.access !== rejected) return stored.access;

    try {
      const tokens = await requestTokens(config, {
        grant_type: "refresh_token",
        refresh_token: stored.refresh,
        scope: SCOPE,
      });
      await sql`
        update core.integration_credential set
          refresh_token = ${encrypt(tokens.refresh_token ?? stored.refresh, key)},
          access_token = ${encrypt(tokens.access_token, key)},
          access_token_expires_at = ${expiration(tokens)}
        where provider = ${PROVIDER}
      `;
      return tokens.access_token;
    } catch (error) {
      // Revoked or expired for good. Anything else may be temporary and is retried later.
      if (!(error instanceof TokenError) || error.code !== "invalid_grant") throw error;
      await sql`delete from core.integration_credential where provider = ${PROVIDER}`;
      return null;
    }
  });
}
