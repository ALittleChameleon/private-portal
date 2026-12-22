import { expect, test } from "vitest";
import { toLoginEmail } from "./username";

test("turns a username into its internal address", () => {
  expect(toLoginEmail("  CRojas ", "usuarios.rioloa.cl")).toBe("crojas@usuarios.rioloa.cl");
});

test("uses an email as is", () => {
  expect(toLoginEmail("Ana@RioLoa.cl", "usuarios.rioloa.cl")).toBe("ana@rioloa.cl");
});
