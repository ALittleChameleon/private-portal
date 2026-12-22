import { z } from "zod";
import type { LevelId, ModuleId } from "./permissions";

/** Levels in the order they are offered, from least to most permissions. */
export const LEVEL_NAMES: Record<LevelId, string> = {
  operator: "Operador",
  supervisor: "Supervisor",
  management: "Gerencia",
  local_admin: "Administrador local",
};

export type Zone = { id: string; name: string };

/** Permissions the users panel shows and edits for one person. */
export type Access = {
  isAdmin: boolean;
  /** Missing or null module = no level there. */
  levels: Partial<Record<ModuleId, LevelId | null>>;
};

export const accessSchema = z.object({
  isAdmin: z.boolean(),
  levels: z.partialRecord(
    z.enum(["maintenance", "services", "commercial", "safety"]),
    z.enum(["operator", "supervisor", "management", "local_admin"]).nullable(),
  ),
}) satisfies z.ZodType<Access>;

/** What the users panel saves for one person: zone and permissions. */
export const userUpdateSchema = accessSchema.extend({
  zone: z.string().min(1).max(50).nullable(),
});
