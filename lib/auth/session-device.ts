import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp } from "@/lib/rate-limit";

/**
 * The browser and address a session really belongs to (supabase/027_session_devices.sql).
 * Sign-in runs on the server, so the sign-in service only ever sees the server; this keeps
 * what the visitor's own request said. Sessions are known by a hash of their token only.
 */
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Call right after a successful sign-in or sign-up, with the new session's token. Best effort. */
export async function rememberDevice(token: string | null | undefined, userId: string | null | undefined): Promise<void> {
  if (!token || !userId) return;
  try {
    const h = await headers();
    const ip = clientIp(h);
    const { error } = await createAdminClient().from("session_devices").upsert({
      token_hash: hash(token),
      user_id: userId,
      user_agent: (h.get("user-agent") ?? "").slice(0, 400) || null,
      ip: ip && ip !== "unknown" ? ip.slice(0, 64) : null,
    });
    if (error) console.warn("[session-device] not recorded:", error.message);
  } catch {
    // The list falls back to what the sign-in service recorded.
  }
}

/** What was recorded for these session tokens, by token. */
export async function devicesFor(tokens: string[]): Promise<Map<string, { user_agent: string | null; ip: string | null }>> {
  const out = new Map<string, { user_agent: string | null; ip: string | null }>();
  if (!tokens.length) return out;
  try {
    const byHash = new Map(tokens.map((t) => [hash(t), t]));
    const { data } = await createAdminClient().from("session_devices").select("token_hash, user_agent, ip").in("token_hash", [...byHash.keys()]);
    for (const r of (data ?? []) as { token_hash: string; user_agent: string | null; ip: string | null }[]) {
      const t = byHash.get(r.token_hash);
      if (t) out.set(t, { user_agent: r.user_agent, ip: r.ip });
    }
  } catch {
    // Fall back to the sign-in service's own record.
  }
  return out;
}
