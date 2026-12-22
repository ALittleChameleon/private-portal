import { XMLParser } from "fast-xml-parser";
import { z } from "zod";

/** A value with the moment the machine measured it, which differs between values. */
export type Reading = { value: number; at: Date };

export type Equipment = {
  /** Serial number: the only stable identifier. */
  pin: string;
  /** Name in Operations Center. */
  alias: string | null;
  model: string | null;
  /** Running totals since the machine was new. */
  operatingHours: Reading | null;
  idleHours: Reading | null;
  fuelUsedLitres: Reading | null;
  tankPercent: Reading | null;
  /** Diesel exhaust fluid; only newer models report it. */
  defPercent: Reading | null;
};

export type FleetPage = {
  equipment: Equipment[];
  /** Address of the next page. */
  next: string | null;
  /** Present when the organization still has to be connected to the application. */
  connections: string | null;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  removeNSPrefix: true,
  parseTagValue: false, // Keeps serial numbers as they come.
  isArray: (name) => name === "Equipment" || name === "Links",
});

const text = z.string().trim().min(1).nullish().catch(null);
const timed = <T extends z.ZodRawShape>(shape: T) =>
  z.object({ datetime: z.coerce.date(), ...shape }).nullish().catch(null);
const number = z.string().trim().min(1).transform(Number).pipe(z.number().nonnegative());

// A missing or malformed value becomes null instead of discarding the machine.
const equipmentSchema = z.object({
  EquipmentHeader: z.object({ PIN: text, SerialNumber: text, EquipmentID: text, Model: text }),
  CumulativeOperatingHours: timed({ Hour: number }),
  CumulativeIdleHours: timed({ Hour: number }),
  FuelUsed: timed({ FuelUnits: z.literal("litre"), FuelConsumed: number }),
  FuelRemaining: timed({ Percent: number }),
  DEFRemaining: timed({ Percent: number }),
});

const fleetSchema = z.object({
  Fleet: z.object({
    Links: z.array(z.object({ rel: z.string(), href: z.string() })).default([]),
    Equipment: z.array(z.unknown()).default([]),
  }),
});

/** Reads one page of John Deere's ISO 15143-3 (AEMP 2.0) answer. */
export function parseFleetPage(xml: string): FleetPage {
  const { Fleet: fleet } = fleetSchema.parse(parser.parse(xml));
  const link = (rel: string) => fleet.Links.find((item) => item.rel === rel)?.href ?? null;

  return {
    equipment: fleet.Equipment.flatMap((item) => {
      const parsed = equipmentSchema.safeParse(item);
      if (!parsed.success) return [];
      const { EquipmentHeader: header, ...data } = parsed.data;
      const pin = header.PIN ?? header.SerialNumber;
      if (!pin) return [];

      const reading = (value: number | undefined, at: Date | undefined): Reading | null =>
        value === undefined || at === undefined ? null : { value, at };
      return [
        {
          pin,
          alias: header.EquipmentID ?? null,
          model: header.Model ?? null,
          operatingHours: reading(
            data.CumulativeOperatingHours?.Hour,
            data.CumulativeOperatingHours?.datetime,
          ),
          idleHours: reading(data.CumulativeIdleHours?.Hour, data.CumulativeIdleHours?.datetime),
          fuelUsedLitres: reading(data.FuelUsed?.FuelConsumed, data.FuelUsed?.datetime),
          tankPercent: reading(data.FuelRemaining?.Percent, data.FuelRemaining?.datetime),
          defPercent: reading(data.DEFRemaining?.Percent, data.DEFRemaining?.datetime),
        },
      ];
    }),
    next: link("next"),
    connections: link("connections"),
  };
}
