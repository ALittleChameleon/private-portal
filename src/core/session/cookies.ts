const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

/** The browser never talks to Supabase, so JavaScript cannot read its cookies. */
export const supabaseCookieOptions = baseOptions;

/** The guest cookie identifies nobody and grants no access to data. */
export const GUEST_COOKIE = "rl_guest";
export const guestCookieOptions = { ...baseOptions, maxAge: 60 * 60 * 12 };
