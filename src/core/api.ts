import { NextResponse } from "next/server";

/** Error response; the message is shown to the user as is. */
export function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}
