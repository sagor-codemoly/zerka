import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lightweight readiness endpoint used by the Docker HEALTHCHECK.
// Does not hit Mongo on purpose — liveness only.
export async function GET() {
  return NextResponse.json({ ok: true });
}
