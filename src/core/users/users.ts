import "server-only";
import type { Access, Zone } from "../access/roles";
import { database } from "../database";

export type PortalUser = Access & {
  id: string;
  username: string;
  name: string;
  zone: string | null;
  createdAt: Date;
  lastSignInAt: Date | null;
};

/** Every account with its profile and permissions. Only for the super administrator. */
export async function listUsers(): Promise<PortalUser[]> {
  const rows = await database()<PortalUser[]>`
    select
      profile.id,
      profile.username,
      profile.full_name as name,
      profile.zone_id as zone,
      profile.created_at as "createdAt",
      account.last_sign_in_at as "lastSignInAt",
      coalesce(bool_or(assigned.role_id = 'admin'), false) as "isAdmin",
      coalesce(
        jsonb_object_agg(assigned.module_id, assigned.role_id)
          filter (where assigned.module_id is not null),
        '{}'
      ) as levels
    from core.user_profile as profile
    join auth.users as account on account.id = profile.id
    left join core.user_module_role as assigned on assigned.user_id = profile.id
    group by profile.id, account.id
    order by lower(profile.full_name), profile.username
  `;
  return [...rows];
}

export async function listZones(): Promise<Zone[]> {
  const rows = await database()<Zone[]>`select id, name from core.zone order by name`;
  return [...rows];
}

export type SaveResult = "ok" | "not-admin" | "own-admin" | "unknown-user" | "unknown-zone";

/**
 * Applies someone's zone and permissions: the super administrator flag and the
 * level in each module sent (modules not sent stay as they are). An unchanged
 * level keeps its date and author. Whoever edits cannot drop their own super
 * administrator role, so the portal always has at least one.
 */
export async function saveUser(
  editorId: string,
  userId: string,
  { zone, ...access }: Access & { zone: string | null },
) {
  return database().begin(async (sql): Promise<SaveResult> => {
    // Locked until the end: nobody can remove the editor's role halfway through.
    const editor = await sql`
      select id from core.user_module_role
      where user_id = ${editorId} and role_id = 'admin'
      for update
    `;
    if (editor.length === 0) return "not-admin";
    if (userId === editorId && !access.isAdmin) return "own-admin";

    const user = await sql`select id from core.user_profile where id = ${userId} for update`;
    if (user.length === 0) return "unknown-user";

    if (zone !== null) {
      const known = await sql`select id from core.zone where id = ${zone}`;
      if (known.length === 0) return "unknown-zone";
    }
    await sql`update core.user_profile set zone_id = ${zone} where id = ${userId}`;

    if (access.isAdmin) {
      await sql`
        insert into core.user_module_role (user_id, role_id, module_id, granted_by)
        values (${userId}, 'admin', null, ${editorId})
        on conflict do nothing
      `;
    } else {
      await sql`delete from core.user_module_role where user_id = ${userId} and role_id = 'admin'`;
    }

    for (const [module, level] of Object.entries(access.levels)) {
      if (level) {
        await sql`
          insert into core.user_module_role (user_id, role_id, module_id, granted_by)
          values (${userId}, ${level}, ${module}, ${editorId})
          on conflict (user_id, module_id) do update
            set role_id = excluded.role_id, granted_by = excluded.granted_by, created_at = now()
            where core.user_module_role.role_id <> excluded.role_id
        `;
      } else {
        await sql`
          delete from core.user_module_role where user_id = ${userId} and module_id = ${module}
        `;
      }
    }
    return "ok";
  });
}
