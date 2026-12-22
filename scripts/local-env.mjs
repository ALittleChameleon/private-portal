// Writes .env.local with the local Supabase values (requires `npm run db:start`).
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const output = execFileSync("npx", ["supabase", "status", "-o", "json"], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"],
});
const status = JSON.parse(output.slice(output.indexOf("{"), output.lastIndexOf("}") + 1));
const values = {
  SUPABASE_URL: status.API_URL,
  SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY ?? status.ANON_KEY,
  SUPABASE_SECRET_KEY: status.SECRET_KEY ?? status.SERVICE_ROLE_KEY,
  DATABASE_URL: status.DB_URL,
  USERS_EMAIL_DOMAIN: "usuarios.rioloa.cl",
};
for (const [name, value] of Object.entries(values)) {
  if (!value) throw new Error(`Supabase did not report ${name}. Is it running?`);
}

// Only these variables are replaced; the rest of the file is kept.
const path = ".env.local";
const others = (existsSync(path) ? readFileSync(path, "utf8") : "")
  .split("\n")
  .filter((line) => line.trim() && !(line.split("=")[0].trim() in values));
const updated = Object.entries(values).map(([name, value]) => `${name}=${value}`);

// Added only when missing, so values filled in by hand are never touched.
const defaults = {
  DEERE_CLIENT_ID: "",
  DEERE_CLIENT_SECRET: "",
  DEERE_REDIRECT_URI: "http://localhost:3000/api/integrations/deere/callback",
  DEERE_API_URL: "https://sandboxaemp.deere.com",
  DEERE_TOKEN_KEY: randomBytes(32).toString("base64"),
  CRON_SECRET: randomBytes(32).toString("base64url"),
};
const present = new Set(others.map((line) => line.split("=")[0].trim()));
for (const [name, value] of Object.entries(defaults)) {
  if (!present.has(name)) others.push(`${name}=${value}`);
}

writeFileSync(path, [...updated, ...others].join("\n") + "\n");
console.log("Done: .env.local points to the local Supabase.");
