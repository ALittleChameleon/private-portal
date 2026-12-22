import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/core/access/permissions";
import { userUpdateSchema } from "@/core/access/roles";
import { errorResponse } from "@/core/api";
import { getSession } from "@/core/session/session";
import { saveUser, type SaveResult } from "@/core/users/users";

const FAILURES: Record<Exclude<SaveResult, "ok">, [message: string, status: number]> = {
  "not-admin": ["Solo el super administrador puede cambiar usuarios.", 403],
  "own-admin": ["No puedes quitarte tu propio rol de super administrador.", 409],
  "unknown-user": ["Esa cuenta ya no existe. Recarga la página.", 404],
  "unknown-zone": ["Esa zona no existe.", 400],
};

/** Set someone's zone and permissions. Super administrator only. */
export async function PUT(request: Request, context: RouteContext<"/api/core/users/[id]">) {
  const session = await getSession();
  if (!session) return errorResponse("Tu sesión terminó. Vuelve a entrar.", 401);
  if (session.type !== "user" || !isAdmin(session.grants)) {
    return errorResponse(...FAILURES["not-admin"]);
  }

  const id = z.uuid().safeParse((await context.params).id);
  if (!id.success) return errorResponse(...FAILURES["unknown-user"]);

  const user = userUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!user.success) return errorResponse("Los datos enviados no son válidos.", 400);

  const result = await saveUser(session.id, id.data, user.data);
  if (result !== "ok") return errorResponse(...FAILURES[result]);
  return new NextResponse(null, { status: 204 });
}
