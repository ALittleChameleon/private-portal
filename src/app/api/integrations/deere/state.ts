/** Ties John Deere's answer to the browser that started the connection. */
export const STATE_COOKIE = "rl_deere_state";
export const stateCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/api/integrations/deere",
  maxAge: 10 * 60,
} as const;

/** How the attempt ended, for the notice on the machines page. */
export type ConnectionResult = "connected" | "denied" | "failed" | "not-configured";

export function resultPath(result: ConnectionResult) {
  return `/mantencion?deere=${result}`;
}
