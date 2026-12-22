import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/core/env";
import { GUEST_COOKIE, supabaseCookieOptions } from "@/core/session/cookies";

const PUBLIC_PATHS = ["/login", "/crear-cuenta"];

/**
 * Refreshes the session and redirects depending on whether there is one. This
 * is only a first filter: every page and /api route checks the session again.
 */
export async function proxy(request: NextRequest) {
  const isPublic = PUBLIC_PATHS.includes(request.nextUrl.pathname);

  if (request.cookies.has(GUEST_COOKIE)) {
    return isPublic ? redirectTo(request, "/bienvenida") : NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = env();
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updated) => {
        updated.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        updated.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser instead of just reading the token, so it always agrees with the page.
  const { data } = await supabase.auth.getUser();
  if (!data.user && !isPublic) return redirectTo(request, "/login", response);
  if (data.user && isPublic) return redirectTo(request, "/bienvenida", response);
  return response;
}

function redirectTo(request: NextRequest, path: string, source?: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  source?.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: ["/((?!api/|_next/|brand/|icon.svg|favicon.ico).*)"],
};
