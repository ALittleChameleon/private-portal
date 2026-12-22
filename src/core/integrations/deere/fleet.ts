import "server-only";
import { deereConfig, type DeereConfig } from "./config";
import { parseFleetPage, type Equipment } from "./fleetXml";
import { accessToken, TIMEOUT_MS } from "./oauth";
import { saveReadings } from "./readings";

export type Fleet =
  | {
      status: "ok";
      equipment: Equipment[];
      readAt: Date;
      /** Values added to the history, or null if saving failed. */
      newReadings: number | null;
    }
  /** The environment variables are missing. */
  | { status: "not-configured" }
  /** A super administrator has to authorize the portal; `url` enables the organization. */
  | { status: "not-connected"; url?: string }
  /** John Deere did not answer properly. */
  | { status: "unavailable" };

const MAX_PAGES = 20;
/** John Deere refreshes its answer once an hour, so asking on every visit is pointless. */
const CACHE_MS = 5 * 60_000;
let cached: { fleet: Promise<Fleet>; until: number } | undefined;

/** Latest known values of every machine. Good answers are reused for a few minutes. */
export async function getFleet(): Promise<Fleet> {
  if (cached && cached.until > Date.now()) return cached.fleet;

  const entry = { fleet: readFleet(), until: Date.now() + CACHE_MS };
  cached = entry;
  const fleet = await entry.fleet;
  if (fleet.status !== "ok" && cached === entry) cached = undefined;
  return fleet;
}

/** Keeps people from asking John Deere over and over with the refresh button. */
const MIN_REFRESH_MS = 60_000;

export type RefreshResult = "updated" | "recent" | "failed";

/** Asks John Deere again. If it does not answer, the values already read stay. */
export async function refreshFleet(): Promise<RefreshResult> {
  const current = await cached?.fleet;
  if (current?.status === "ok" && Date.now() - current.readAt.getTime() < MIN_REFRESH_MS) {
    return "recent";
  }

  const fleet = await readFleet();
  if (fleet.status === "unavailable") return "failed";
  cached =
    fleet.status === "ok"
      ? { fleet: Promise.resolve(fleet), until: Date.now() + CACHE_MS }
      : undefined;
  return "updated";
}

/** Asks John Deere and adds what it answers to the history. */
export async function readFleet(): Promise<Fleet> {
  const config = deereConfig();
  if (!config) return { status: "not-configured" };

  try {
    let token = await accessToken(config);
    if (!token) return { status: "not-connected" };

    const equipment: Equipment[] = [];
    let next: string | null = new URL("/Fleet/1", config.DEERE_API_URL).href;
    for (let page = 0; next && page < MAX_PAGES; page++) {
      let response = await requestPage(config, next, token);
      if (response.status === 401) {
        token = await accessToken(config, token);
        if (!token) return { status: "not-connected" };
        response = await requestPage(config, next, token);
      }
      if (response.status === 403) return { status: "not-connected" };
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const content = parseFleetPage(await response.text());
      if (content.connections) return { status: "not-connected", url: content.connections };
      equipment.push(...content.equipment);
      next = content.next;
    }
    return { status: "ok", equipment, readAt: new Date(), newReadings: await save(equipment) };
  } catch (error) {
    console.error("John Deere fleet request failed:", error instanceof Error ? error.message : error);
    return { status: "unavailable" };
  }
}

/** A failure to save must not keep people from seeing the machines. */
async function save(equipment: Equipment[]) {
  try {
    return await saveReadings(equipment);
  } catch (error) {
    console.error("Saving the readings failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

function requestPage(config: DeereConfig, url: string, token: string) {
  // The token only travels to the configured server, whatever the links say.
  if (new URL(url).origin !== new URL(config.DEERE_API_URL).origin) {
    throw new Error("unexpected address in the next page link");
  }
  return fetch(url, {
    headers: { Accept: "application/xml", Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}
