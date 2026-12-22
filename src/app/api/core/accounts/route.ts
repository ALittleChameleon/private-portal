import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { errorResponse } from "@/core/api";
import { env } from "@/core/env";
import { newAccountSchema } from "@/core/session/account";
import { GUEST_COOKIE } from "@/core/session/cookies";
import { createAdminClient, createUserClient } from "@/core/session/supabase";
import { toLoginEmail } from "@/core/session/username";

/**
 * Create an account: it is active right away and the session starts signed in.
 * It has no roles; an administrator grants permissions later.
 */
export async function POST(request: Request) {
  const account = newAccountSchema.safeParse(await request.json().catch(() => null));
  if (!account.success) {
    const issue = account.error.issues.find((i) => i.path.length && i.code !== "invalid_type");
    return errorResponse(issue?.message ?? "Completa todos los datos.", 400);
  }

  const { name, username, password } = account.data;
  const email = toLoginEmail(username, env().USERS_EMAIL_DOMAIN);

  const { error } = await createAdminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Internal address: there is no inbox to confirm.
    user_metadata: { name },
  });
  if (error?.code === "email_exists") {
    return errorResponse("Ese usuario ya existe. Prueba con otro.", 409);
  }
  if (error?.code === "weak_password") {
    return errorResponse("La contraseña es muy fácil de adivinar. Prueba con otra.", 400);
  }
  if (error) {
    console.error("Account creation failed:", error.message);
    return errorResponse("No pudimos crear la cuenta. Intenta de nuevo.", 503);
  }

  const supabase = await createUserClient();
  const signIn = await supabase.auth.signInWithPassword({ email, password });
  if (signIn.error) {
    console.error("Account created, but sign-in failed:", signIn.error.message);
    return errorResponse("Tu cuenta ya está creada. Ve a iniciar sesión para entrar.", 503);
  }

  (await cookies()).delete(GUEST_COOKIE);
  return new NextResponse(null, { status: 201 });
}
