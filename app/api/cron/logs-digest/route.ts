import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { sendDigest } from "@/lib/monitoring/digest";
import { recordEvent } from "@/lib/monitoring/events";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Fails closed. */
function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/** The daily platform logs report, by email with a PDF copy (lib/monitoring/digest.ts). Scheduled in vercel.json. */
export async function GET(req: Request) {
  if (!authorised(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await sendDigest();
    if (result.failed.length) {
      await recordEvent({ kind: "error", severity: "warning", source: "digest", message: `The daily logs report could not be emailed to ${result.failed.length} address(es).`, dedupeSeconds: 0 });
    }
    return NextResponse.json({ ok: result.failed.length === 0, sent: result.sent.length, failed: result.failed.length });
  } catch (e) {
    console.error("[cron] logs-digest failed:", e);
    await recordEvent({ kind: "error", severity: "warning", source: "digest", message: `The daily logs report failed: ${(e as Error).message}`.slice(0, 400), dedupeSeconds: 0 });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
