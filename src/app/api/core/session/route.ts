import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/core/api";
import { env } from "@/core/env";
import { GUEST_COOKIE } from "@/core/session/cookies";
import { createUserClient } from "@/core/session/supabase";
import { toLoginEmail } from "@/core/session/username";

const credentialsSchema = z.object({
  username: z.string().trim().min(1).max(200),
  password: z.string().min(1).max(200),
});

/** Sign in. */
export async function POST(request: Request) {
  const credentials = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!credentials.success) return errorResponse("Escribe tu usuario y tu contraseña.", 400);

  const supabase = await createUserClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: toLoginEmail(credentials.data.username, env().USERS_EMAIL_DOMAIN),
    password: credentials.data.password,
  });

  if (error?.status === 429) {
    return errorResponse("Hubo demasiados intentos. Espera unos minutos y vuelve a probar.", 429);
  }
  if (error?.status === 400) {
    return errorResponse("El usuario o la contraseña no coinciden.", 401);
  }
  if (error) {
    console.error("Sign-in failed:", error.message);
    return errorResponse("No pudimos conectar con el servicio de ingreso. Intenta de nuevo.", 503);
  }

  (await cookies()).delete(GUEST_COOKIE);
  return new NextResponse(null, { status: 204 });
}

/** Sign out on this device only. */
export async function DELETE() {
  const cookieStore = await cookies();
  if (cookieStore.has(GUEST_COOKIE)) {
    cookieStore.delete(GUEST_COOKIE);
  } else {
    await (await createUserClient()).auth.signOut({ scope: "local" });
  }
  return new NextResponse(null, { status: 204 });
}
