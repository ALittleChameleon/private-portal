import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { deereConfig } from "@/core/integrations/deere/config";
import { authorizationUrl } from "@/core/integrations/deere/oauth";
import { requireAdmin } from "@/core/session/session";
import { resultPath, STATE_COOKIE, stateCookieOptions } from "../state";

/** Sends a super administrator to sign in to John Deere. */
export async function GET() {
  await requireAdmin();
  const config = deereConfig();
  if (!config) redirect(resultPath("not-configured"));

  const state = randomBytes(32).toString("base64url");
  (await cookies()).set(STATE_COOKIE, state, stateCookieOptions);
  redirect(authorizationUrl(config, state).href);
}
