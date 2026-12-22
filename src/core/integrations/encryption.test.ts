import { randomBytes } from "node:crypto";
import { expect, test } from "vitest";
import { decrypt, encrypt } from "./encryption";

const key = randomBytes(32).toString("base64");

test("decrypts what it encrypted, without repeating the result", () => {
  const encrypted = encrypt("tokén", key);
  expect(decrypt(encrypted, key)).toBe("tokén");
  expect(encrypt("tokén", key)).not.toBe(encrypted);
});

test("rejects another key and altered values", () => {
  const encrypted = encrypt("token", key);
  expect(() => decrypt(encrypted, randomBytes(32).toString("base64"))).toThrow();
  const altered = Buffer.from(encrypted, "base64");
  altered[altered.length - 1] ^= 1;
  expect(() => decrypt(altered.toString("base64"), key)).toThrow();
});
