import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { errorResponse } from "@/core/api";
import { readFleet } from "@/core/integrations/deere/fleet";

/**
 * Stores the latest values of every machine. Vercel Cron calls it once an hour
 * (see vercel.json) with CRON_SECRET; nobody else can.
 */
export async function GET(request: Request) {
  if (!isCron(request)) return errorResponse("No autorizado.", 401);

  const fleet = await readFleet();
  if (fleet.status !== "ok") return errorResponse(`John Deere: ${fleet.status}`, 503);
  if (fleet.newReadings === null) return errorResponse("No se pudieron guardar las lecturas.", 500);
  return NextResponse.json({ machines: fleet.equipment.length, newReadings: fleet.newReadings });
}

function isCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  const received = request.headers.get("authorization") ?? "";
  return timingSafeEqual(digest(received), digest(`Bearer ${secret}`));
}
