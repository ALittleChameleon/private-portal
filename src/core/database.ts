import "server-only";
import postgres from "postgres";
import { env } from "./env";

type Client = ReturnType<typeof connect>;

function connect() {
  return postgres(env().DATABASE_URL, {
    prepare: false, // Supabase's transaction pooler does not support prepared statements.
    max: 5,
    idle_timeout: 20,
  });
}

// Kept on globalThis so hot reload in development does not pile up connections.
const shared = globalThis as typeof globalThis & { databaseClient?: Client };

/**
 * Direct PostgreSQL access. It bypasses RLS, so whoever calls it must have
 * checked the session and its permissions first.
 */
export function database(): Client {
  return (shared.databaseClient ??= connect());
}
