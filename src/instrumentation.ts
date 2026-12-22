const HOUR_MS = 60 * 60_000;

// Kept on globalThis: hot reload may run this file again.
const shared = globalThis as typeof globalThis & { fleetTimer?: NodeJS.Timeout };

/**
 * Runs once when the server starts. In development it does the job of Vercel
 * Cron, which only exists once deployed: read the machines every hour.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "development") {
    const { readFleet } = await import("./core/integrations/deere/fleet");
    void readFleet();
    clearInterval(shared.fleetTimer);
    shared.fleetTimer = setInterval(() => void readFleet(), HOUR_MS);
  }
}
