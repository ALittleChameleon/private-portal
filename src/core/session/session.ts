import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { canEnterModule, isAdmin, type Grant, type ModuleId } from "../access/permissions";
import { database } from "../database";
import { GUEST_COOKIE } from "./cookies";
import { createUserClient } from "./supabase";

export type Session =
  | { type: "user"; id: string; name: string; grants: Grant[] }
  | { type: "guest"; name: string; grants: [] };

/**
 * Current session, confirmed with Supabase, with roles read from the database
 * on every request so a change of permissions applies right away.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  if ((await cookies()).has(GUEST_COOKIE)) {
    return { type: "guest", name: "Invitado", grants: [] };
  }

  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { id } = data.user;
  const sql = database();
  const [[profile], grants] = await Promise.all([
    sql<{ name: string }[]>`select full_name as name from core.user_profile where id = ${id}`,
    sql<Grant[]>`
      select role_id as role, module_id as module
      from core.user_module_role
      where user_id = ${id}
    `,
  ]);
  if (!profile) throw new Error(`User ${id} has no profile.`);

  return { type: "user", id, name: profile.name, grants: [...grants] };
});

export async function requireSession(): Promise<Session> {
  return (await getSession()) ?? redirect("/login");
}

/** For module pages: whoever has no role in the module goes back to the welcome page. */
export async function requireModule(module: ModuleId): Promise<Session> {
  const session = await requireSession();
  if (!canEnterModule(session.grants, module)) redirect("/bienvenida");
  return session;
}

/** For administration pages: anyone else goes back to the welcome page. */
export async function requireAdmin() {
  const session = await requireSession();
  if (session.type !== "user" || !isAdmin(session.grants)) redirect("/bienvenida");
  return session;
}
