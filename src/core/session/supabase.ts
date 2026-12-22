import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "../env";
import { supabaseCookieOptions } from "./cookies";

/** Supabase client acting as whoever makes the request. Server only. */
export async function createUserClient() {
  const cookieStore = await cookies();
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = env();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (updated) => {
        try {
          updated.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Pages cannot write cookies; proxy.ts takes care of refreshing them.
        }
      },
    },
  });
}

/**
 * Client with full access that bypasses RLS. Use it only in /api routes, after
 * validating the data and the caller's permissions.
 */
export function createAdminClient() {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = env();
  return createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
