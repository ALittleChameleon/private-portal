import { canEnterModule, type ModuleId } from "./access/permissions";
import type { Session } from "./session/session";

export type Module = {
  id: ModuleId;
  name: string;
  description: string;
  /** Set once the module is built; without it, nobody sees the module. */
  path?: string;
};

export type AvailableModule = Module & { path: string };

const MODULES: Module[] = [
  {
    id: "maintenance",
    name: "Mantención",
    description: "Informes y alertas de equipos",
    path: "/mantencion",
  },
  { id: "services", name: "Control de servicios", description: "Trabajos en faena por contrato" },
  { id: "commercial", name: "Comercial", description: "Clientes y contratos" },
  { id: "safety", name: "Prevención", description: "Seguridad en faena" },
];

export const MODULE_NAMES = Object.fromEntries(
  MODULES.map(({ id, name }) => [id, name]),
) as Record<ModuleId, string>;

/** Modules already built, whoever is asking. */
export const BUILT_MODULES = MODULES.filter(
  (item): item is AvailableModule => item.path !== undefined,
);

/** Modules already built that the person can enter. */
export function modulesFor(session: Session): AvailableModule[] {
  return BUILT_MODULES.filter(({ id }) => canEnterModule(session.grants, id));
}
