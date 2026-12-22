import { expect, test } from "vitest";
import { toMachines } from "./machines";

const now = new Date("2026-12-21T21:00:00Z");
const at = new Date("2026-12-21T20:00:00Z");
const machine = (pin: string, hoursAt = at) => ({
  pin,
  alias: "Alias",
  model: "624 P",
  operatingHours: { value: 5815.7, at: hoursAt },
  idleHours: { value: 2428.29, at },
  fuelUsedLitres: { value: 52938, at },
  tankPercent: { value: 53.2, at },
  defPercent: null,
});

test("uses the company's names and order, and computes the averages", () => {
  const machines = toMachines([machine("1YN644GAKTLA00484"), machine("1DW624PACRLX24523")], now);
  expect(machines.map(({ name }) => name)).toEqual(["CF23", "CF24", "CF25", "EX 1", "EX 2"]);
  expect(machines[0].idlePercent).toBeCloseTo(41.75, 2);
  expect(machines[0].litresPerHour).toBeCloseTo(9.1, 1);
  expect(machines.map(({ status }) => status)).toEqual([
    "current",
    "no-data",
    "current",
    "no-data",
    "no-data",
  ]);
});

test("hides CF19 and adds machines nobody named yet", () => {
  const machines = toMachines([machine("1DW624KZPCD649744"), machine("NEW")], now);
  expect(machines).toHaveLength(6);
  expect(machines.at(-1)).toMatchObject({ pin: "NEW", name: "Alias" });
});

test("more than three days without hours means no signal", () => {
  const [cf23] = toMachines([machine("1DW624PACRLX24523", new Date("2026-12-15T12:00:00Z"))], now);
  expect(cf23.status).toBe("no-signal");
});
