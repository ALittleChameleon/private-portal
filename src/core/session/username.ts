/**
 * Supabase Auth identifies people by email. Whoever signs in with a username
 * gets an internal address that receives no mail.
 */
export function toLoginEmail(username: string, domain: string): string {
  const clean = username.trim().toLowerCase();
  return clean.includes("@") ? clean : `${clean}@${domain}`;
}
