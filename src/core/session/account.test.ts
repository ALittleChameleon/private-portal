import { expect, test } from "vitest";
import { newAccountSchema } from "./account";

const valid = { name: "Ana Díaz", username: "ADiaz", password: "a-long-password" };

test("normalizes the username", () => {
  expect(newAccountSchema.parse(valid).username).toBe("adiaz");
});

test.each([
  ["an email as username", { username: "ana@rioloa.cl" }],
  ["a username with spaces", { username: "ana diaz" }],
  ["a short password", { password: "1234567" }],
  ["a password over 72 bytes", { password: "ñ".repeat(37) }],
  ["a blank name", { name: "   " }],
])("rejects %s", (_, change) => {
  expect(newAccountSchema.safeParse({ ...valid, ...change }).success).toBe(false);
});
