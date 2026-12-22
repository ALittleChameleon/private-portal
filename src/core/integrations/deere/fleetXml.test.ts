import { expect, test } from "vitest";
import { parseFleetPage } from "./fleetXml";

// Shortened from a real answer (2026-12-21).
const cf23 = `
  <Equipment>
    <EquipmentHeader>
      <OEMName>JOHN DEERE</OEMName><Model>624 P</Model><EquipmentID>CF23 CrisToro</EquipmentID>
      <SerialNumber>1DW624PACRLX24523</SerialNumber><PIN>1DW624PACRLX24523</PIN>
    </EquipmentHeader>
    <CumulativeIdleHours datetime="2026-12-21T19:58:48.000Z"><Hour>2428.29</Hour></CumulativeIdleHours>
    <CumulativeOperatingHours datetime="2026-12-21T20:22:57.000Z"><Hour>5815.70</Hour></CumulativeOperatingHours>
    <DEFRemaining datetime="2026-12-21T19:58:48.000Z"><Percent>96.00</Percent></DEFRemaining>
    <FuelUsed datetime="2026-12-21T19:58:48.000Z"><FuelUnits>litre</FuelUnits><FuelConsumed>52938</FuelConsumed></FuelUsed>
    <FuelRemaining datetime="2026-12-21T19:58:48.000Z"><Percent>53.20</Percent></FuelRemaining>
  </Equipment>`;
const fleet = (content: string) =>
  `<Fleet xmlns="http://standards.iso.org/iso/15143/-3" version="2">${content}</Fleet>`;

test("reads each value with its own time", () => {
  expect(parseFleetPage(fleet(cf23))).toEqual({
    equipment: [
      {
        pin: "1DW624PACRLX24523",
        alias: "CF23 CrisToro",
        model: "624 P",
        operatingHours: { value: 5815.7, at: new Date("2026-12-21T20:22:57Z") },
        idleHours: { value: 2428.29, at: new Date("2026-12-21T19:58:48Z") },
        fuelUsedLitres: { value: 52938, at: new Date("2026-12-21T19:58:48Z") },
        tankPercent: { value: 53.2, at: new Date("2026-12-21T19:58:48Z") },
        defPercent: { value: 96, at: new Date("2026-12-21T19:58:48Z") },
      },
    ],
    next: null,
    connections: null,
  });
});

test("a missing or malformed value does not discard the machine", () => {
  const [machine] = parseFleetPage(
    fleet(`<Equipment><EquipmentHeader><PIN>ABC</PIN></EquipmentHeader>
      <CumulativeOperatingHours datetime="2026-12-21T20:22:57Z"><Hour></Hour></CumulativeOperatingHours>
      <FuelRemaining datetime="nope"><Percent>10</Percent></FuelRemaining></Equipment>`),
  ).equipment;
  expect(machine).toMatchObject({ pin: "ABC", operatingHours: null, idleHours: null, tankPercent: null });
});

test("finds the links and accepts a fleet without machines", () => {
  const page = parseFleetPage(
    fleet(`<Links><rel>next</rel><href>https://x.test/Fleet/2</href></Links>
      <Links><rel>connections</rel><href>https://x.test/connect</href></Links>`),
  );
  expect(page).toEqual({
    equipment: [],
    next: "https://x.test/Fleet/2",
    connections: "https://x.test/connect",
  });
});

test("rejects an answer that is not a fleet", () => {
  expect(() => parseFleetPage("<html><body>Error</body></html>")).toThrow();
});
