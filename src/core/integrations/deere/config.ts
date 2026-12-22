import "server-only";
import { z } from "zod";

const OAUTH_URL = "https://signin.johndeere.com/oauth2/aus78tnlaysMraFhC1t7/v1";

const schema = z.object({
  DEERE_CLIENT_ID: z.string().min(1),
  DEERE_CLIENT_SECRET: z.string().min(1),
  DEERE_REDIRECT_URI: z.url(),
  DEERE_API_URL: z.url(),
  DEERE_TOKEN_KEY: z.base64().refine((key) => Buffer.from(key, "base64").length === 32),
  /** Only to test against a fake server. */
  DEERE_OAUTH_URL: z.url().default(OAUTH_URL),
});

/** Integration settings, or null while any is missing: the rest of the portal works without them. */
export function deereConfig() {
  const result = schema.safeParse(process.env);
  if (result.success) return result.data;
  const names = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
  console.warn(`John Deere is not configured. Missing or invalid: ${names}.`);
  return null;
}

export type DeereConfig = NonNullable<ReturnType<typeof deereConfig>>;
