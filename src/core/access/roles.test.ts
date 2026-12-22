import { expect, test } from "vitest";
import { accessSchema, userUpdateSchema } from "./roles";

test("accepts a level per module, no level, or none at all", () => {
  const access = { isAdmin: false, levels: { maintenance: "supervisor", safety: null } };
  expect(accessSchema.safeParse(access).success).toBe(true);
  expect(accessSchema.safeParse({ isAdmin: true, levels: {} }).success).toBe(true);
});

test.each([
  ["an unknown level", { isAdmin: false, levels: { maintenance: "owner" } }],
  ["admin as a module level", { isAdmin: false, levels: { maintenance: "admin" } }],
  ["an unknown module", { isAdmin: false, levels: { payroll: "operator" } }],
  ["a missing super administrator flag", { levels: {} }],
])("rejects %s", (_, access) => {
  expect(accessSchema.safeParse(access).success).toBe(false);
});

test("the saved user carries a zone or none", () => {
  const user = { isAdmin: false, levels: {}, zone: "antofagasta" };
  expect(userUpdateSchema.safeParse(user).success).toBe(true);
  expect(userUpdateSchema.safeParse({ ...user, zone: null }).success).toBe(true);
  expect(userUpdateSchema.safeParse({ isAdmin: false, levels: {} }).success).toBe(false);
});
