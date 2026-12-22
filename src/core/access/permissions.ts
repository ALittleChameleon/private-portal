/** Ids match the core.module and core.role tables. */
export type ModuleId = "maintenance" | "services" | "commercial" | "safety";
export type RoleId = "operator" | "supervisor" | "management" | "local_admin" | "admin";

/** Roles that are a level within one module. "admin" is the portal-wide super administrator. */
export type LevelId = Exclude<RoleId, "admin">;

/** A role someone holds: a level in one module, or the super administrator (no module). */
export type Grant = { role: "admin"; module: null } | { role: LevelId; module: ModuleId };

/**
 * Modules anyone in the portal can enter, guests included. Entering gives no
 * rights over data: every query and action must still check hasRole.
 */
const OPEN_MODULES: ModuleId[] = ["maintenance"];

/** Whether the module is open to everyone or the person has a level in it. */
export function canEnterModule(grants: Grant[], module: ModuleId): boolean {
  if (OPEN_MODULES.includes(module)) return true;
  return grants.some((grant) => grant.role === "admin" || grant.module === module);
}

/**
 * Whether someone holds one of the levels in the module. The super
 * administrator passes every check; levels do not imply each other, so an
 * action allowed to several must list them all.
 */
export function hasRole(grants: Grant[], levels: LevelId[], module: ModuleId): boolean {
  return grants.some(
    (grant) => grant.role === "admin" || (grant.module === module && levels.includes(grant.role)),
  );
}

/** Whether someone is the portal's super administrator. */
export function isAdmin(grants: Grant[]): boolean {
  return grants.some((grant) => grant.role === "admin");
}
