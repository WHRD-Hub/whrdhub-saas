import type { Instrumentation } from "next";

/**
 * Server errors go to the platform log (/hub/logs) as well as the hosting logs. The same error
 * on the same route folds into one row with a hit count, so a broken page does not write a row
 * per visitor. Only the message and where it happened are kept: never the request's headers,
 * cookies or body, which can carry personal details.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const message = err instanceof Error ? err.message : String(err);
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest) : undefined;
  // Next signals redirects and "not found" by throwing; those are not failures.
  if (digest && /^(NEXT_REDIRECT|NEXT_NOT_FOUND|NEXT_HTTP_ERROR_FALLBACK|DYNAMIC_SERVER_USAGE|BAILOUT_TO_CLIENT_SIDE_RENDERING)/.test(digest)) return;
  // The visitor left (closed the tab, navigated away) before the response finished. Nothing broke.
  if (/destination stream closed early|aborted|ECONNRESET|socket hang up/i.test(message)) return;
  try {
    const { recordEvent, shortHash } = await import("@/lib/monitoring/events");
    const where = context.routePath || request.path.replace(/\?.*$/, "");
    await recordEvent({
      kind: "error",
      severity: "warning",
      source: context.routeType,
      message: `${where}: ${message}`.slice(0, 500),
      detail: { route: where, method: request.method, routeType: context.routeType, digest },
      fingerprint: `error:${shortHash(`${where}|${message.slice(0, 200)}`)}`,
      dedupeSeconds: 60 * 60,
    });
  } catch {
    // The log is best effort; the error itself is already in the hosting logs.
  }
};
