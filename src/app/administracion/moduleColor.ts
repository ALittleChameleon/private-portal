import type { CSSProperties } from "react";
import type { ModuleId } from "@/core/access/permissions";

/** Exposes the module's identity color (a token) as --module-color. */
export function moduleColor(module: ModuleId) {
  return { "--module-color": `var(--module-${module})` } as CSSProperties;
}
