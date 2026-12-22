import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { deereConfig, type DeereConfig } from "@/core/integrations/deere/config";
import { readFleet } from "@/core/integrations/deere/fleet";
import { connect } from "@/core/integrations/deere/oauth";
import { requireAdmin } from "@/core/session/session";
import { resultPath, STATE_COOKIE, stateCookieOptions } from "../state";

/** Where John Deere sends the browser back after signing in. */
export async function GET(request: NextRequest) {
  const session = await requireAdmin();
  const config = deereConfig();
  if (!config) redirect(resultPath("not-configured"));

  const query = request.nextUrl.searchParams;
  const store = await cookies();
  const state = store.get(STATE_COOKIE)?.value;
  store.delete({ name: STATE_COOKIE, path: stateCookieOptions.path });

  if (query.has("error")) {
    console.error("John Deere denied the connection:", query.get("error"));
    redirect(resultPath("denied"));
  }
  const code = query.get("code");
  // Back from enabling the organization (see below): there is nothing to exchange.
  if (!code) redirect("/mantencion");
  if (!state || state !== query.get("state")) redirect(resultPath("failed"));

  try {
    await connect(config, code, session.id);
  } catch (error) {
    console.error("John Deere connection failed:", error instanceof Error ? error.message : error);
    redirect(resultPath("failed"));
  }

  // The organization may still have to be enabled for the application. Only
  // here, right after signing in, so it can never become a redirect loop.
  const fleet = await readFleet();
  const url = fleet.status === "not-connected" ? connectionsUrl(config, fleet.url) : null;
  redirect(url ?? resultPath("connected"));
}

function connectionsUrl(config: DeereConfig, link: string | undefined) {
  if (!link || !URL.canParse(link)) return null;
  const url = new URL(link);
  if (url.protocol !== "https:" || !/(^|\.)(deere|johndeere)\.com$/.test(url.hostname)) return null;
  url.searchParams.set("redirect_uri", config.DEERE_REDIRECT_URI);
  return url.href;
}
