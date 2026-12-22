"use server";

import { refresh } from "next/cache";
import { refreshFleet, type RefreshResult } from "@/core/integrations/deere/fleet";
import { requireModule } from "@/core/session/session";

/** Asks John Deere for new values and shows them. For whoever can see the machines. */
export async function refreshMachines(): Promise<RefreshResult> {
  await requireModule("maintenance");
  const result = await refreshFleet();
  refresh();
  return result;
}
