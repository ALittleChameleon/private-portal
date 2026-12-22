import type { Equipment, Reading } from "@/core/integrations/deere/fleetXml";

/** Machines to show, in order, with the name the company uses. Matched by PIN (serial number). */
const MACHINES = [
  { pin: "1DW624PACRLX24523", name: "CF23" },
  { pin: "1BZ624KAHND001812", name: "CF24" },
  { pin: "1YN644GAKTLA00484", name: "CF25" },
  { pin: "1FF350GXVED810313", name: "EX 1" },
  { pin: "1F9350GXJLD808297", name: "EX 2" },
];

/** CF19: its modem stopped working in 2023, so what John Deere has is not real. */
const HIDDEN_PINS = ["1DW624KZPCD649744"];

const NO_SIGNAL_MS = 3 * 24 * 60 * 60_000;

export type Machine = {
  pin: string;
  name: string;
  model: string | null;
  status: "current" | "no-signal" | "no-data";
  operatingHours: Reading | null;
  tankPercent: Reading | null;
  /** Share of the engine hours spent idling, since the machine was new. */
  idlePercent: number | null;
  /** Average consumption since the machine was new. */
  litresPerHour: number | null;
};

/**
 * The company's machines with their latest values. Any other machine John Deere
 * reports goes last, under its Operations Center name.
 */
export function toMachines(equipment: Equipment[], now: Date): Machine[] {
  const known = new Set([...MACHINES.map(({ pin }) => pin), ...HIDDEN_PINS]);
  const others = equipment
    .filter(({ pin }) => !known.has(pin))
    .map(({ pin, alias }) => ({ pin, name: alias ?? pin }));

  return [...MACHINES, ...others].map(({ pin, name }) => {
    const data = equipment.find((item) => item.pin === pin);
    const hours = data?.operatingHours ?? null;
    const perHour = (reading: Reading | null | undefined) =>
      reading && hours && hours.value > 0 ? reading.value / hours.value : null;
    const idle = perHour(data?.idleHours);

    return {
      pin,
      name,
      model: data?.model ?? null,
      status: !hours
        ? "no-data"
        : now.getTime() - hours.at.getTime() > NO_SIGNAL_MS
          ? "no-signal"
          : "current",
      operatingHours: hours,
      tankPercent: data?.tankPercent ?? null,
      idlePercent: idle === null ? null : idle * 100,
      litresPerHour: perHour(data?.fuelUsedLitres),
    };
  });
}
