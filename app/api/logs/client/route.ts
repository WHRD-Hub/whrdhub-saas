import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { recordEvent, shortHash } from "@/lib/monitoring/events";
import { isNoise, routeOf, scrub, type ClientError } from "@/lib/monitoring/client-errors";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

const SOURCE: Record<ClientError["type"], { source: string; severity: "info" | "warning" }> = {
  toast: { source: "toast", severity: "info" },
  shown: { source: "shown", severity: "info" },
  exception: { source: "browser", severity: "warning" },
  crash: { source: "crash", severity: "warning" },
};

/**
 * Errors people met in the browser (components/monitoring/error-watcher.tsx): error toasts,
 * error messages on the page, uncaught exceptions and crashed pages. The same message on the
 * same route folds into one row with a hit count. Who saw it is kept as the account id when
 * someone is signed in, so a super admin can follow up; messages are scrubbed of email
 * addresses and phone numbers first.
 */
export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  // A real page sends a few batches at most; more is someone posting on purpose.
  if (!(await rateLimit(`client-log:${ip}`, 600, 60)).ok) return new NextResponse(null, { status: 204 });

  let items: ClientError[] = [];
  try {
    const body = JSON.parse((await req.text()).slice(0, 30_000)) as unknown;
    items = (Array.isArray(body) ? body : [body]) as ClientError[];
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  let account: string | null = null;
  try { account = (await getCurrentUser())?.id ?? null; } catch { /* signed out, or sign-in is down */ }

  for (const item of items.slice(0, 10)) {
    const kind = SOURCE[item?.type];
    if (!kind || typeof item.message !== "string") continue;
    const message = scrub(item.message);
    const stack = typeof item.stack === "string" ? item.stack.slice(0, 1500) : undefined;
    if (!message || isNoise(message, stack)) continue;
    const route = routeOf(String(item.page ?? "/"));
    await recordEvent({
      kind: "error",
      severity: kind.severity,
      source: kind.source,
      message: `${route}: ${message}`,
      detail: {
        page: route,
        ...(account ? { account } : {}),
        ...(stack ? { stack } : {}),
        ...(item.digest ? { digest: String(item.digest).slice(0, 80) } : {}),
        userAgent: (req.headers.get("user-agent") ?? "").slice(0, 160),
      },
      ip,
      fingerprint: `client:${kind.source}:${shortHash(`${route}|${message}`)}`,
      dedupeSeconds: 6 * 60 * 60,
    });
  }
  return new NextResponse(null, { status: 204 });
}
