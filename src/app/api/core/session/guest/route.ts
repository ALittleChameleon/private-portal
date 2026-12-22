import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { GUEST_COOKIE, guestCookieOptions } from "@/core/session/cookies";
import { createUserClient } from "@/core/session/supabase";

/** Enter as a guest: a profile with no data attached. */
export async function POST() {
  const cookieStore = await cookies();
  const hasAccount = cookieStore.getAll().some(({ name }) => name.startsWith("sb-"));
  if (hasAccount) await (await createUserClient()).auth.signOut({ scope: "local" });

  cookieStore.set(GUEST_COOKIE, "1", guestCookieOptions);
  return new NextResponse(null, { status: 204 });
}
