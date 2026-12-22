import { describe, expect, test } from "vitest";
import { canEnterModule, hasRole, isAdmin, type Grant } from "./permissions";

const admin: Grant = { role: "admin", module: null };
const supervisor: Grant = { role: "supervisor", module: "maintenance" };

describe("canEnterModule", () => {
  test("without roles only the open modules can be entered", () => {
    expect(canEnterModule([], "maintenance")).toBe(true);
    expect(canEnterModule([], "commercial")).toBe(false);
  });

  test("a level opens its own module only", () => {
    const commercial: Grant = { role: "operator", module: "commercial" };
    expect(canEnterModule([commercial], "commercial")).toBe(true);
    expect(canEnterModule([commercial], "safety")).toBe(false);
  });

  test("the super administrator enters every module", () => {
    expect(canEnterModule([admin], "safety")).toBe(true);
  });
});

describe("hasRole", () => {
  test("applies only in its own module", () => {
    expect(hasRole([supervisor], ["supervisor"], "maintenance")).toBe(true);
    expect(hasRole([supervisor], ["supervisor"], "safety")).toBe(false);
  });

  test("levels do not stand in for each other", () => {
    const localAdmin: Grant = { role: "local_admin", module: "maintenance" };
    expect(hasRole([localAdmin], ["supervisor"], "maintenance")).toBe(false);
    expect(hasRole([supervisor], ["supervisor", "local_admin"], "maintenance")).toBe(true);
  });

  test("the super administrator passes every check", () => {
    expect(hasRole([admin], ["operator"], "commercial")).toBe(true);
  });
});

test("isAdmin", () => {
  expect(isAdmin([supervisor])).toBe(false);
  expect(isAdmin([supervisor, admin])).toBe(true);
});
