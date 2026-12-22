import "server-only";
import { database } from "../../database";
import type { Equipment, Reading } from "./fleetXml";

/** Adds the values not stored yet to the history. Returns how many were new. */
export async function saveReadings(equipment: Equipment[]): Promise<number> {
  const rows = equipment.flatMap((machine) => {
    // Names match the check on maintenance.machine_reading.metric.
    const metrics: Record<string, Reading | null> = {
      operating_hours: machine.operatingHours,
      idle_hours: machine.idleHours,
      fuel_used_litres: machine.fuelUsedLitres,
      tank_percent: machine.tankPercent,
      def_percent: machine.defPercent,
    };
    return Object.entries(metrics).flatMap(([metric, reading]) =>
      reading
        ? [{ pin: machine.pin, metric, value: reading.value, measured_at: reading.at, source: "deere" }]
        : [],
    );
  });
  if (rows.length === 0) return 0;

  const sql = database();
  const saved = await sql`
    insert into maintenance.machine_reading ${sql(rows)}
    on conflict (pin, metric, measured_at, source) do nothing
  `;
  return saved.count;
}
