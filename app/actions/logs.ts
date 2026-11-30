"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { runAndRecordChecks } from "@/lib/monitoring/health";
import { detectAttacks } from "@/lib/monitoring/detect";
import { sendDigest } from "@/lib/monitoring/digest";

/** Platform logs are for Hub super administrators only; every action re-checks. */
async function requireSuperAdmin() {
  const user = await getCurrentUser();
  return user?.profile?.is_hub_admin ? user : null;
}

export async function runChecksNow(): Promise<{ ok?: true; error?: string }> {
  const user = await requireSuperAdmin();
  if (!user) return { error: "Only Hub super administrators can run the checks." };
  await runAndRecordChecks("manual");
  await detectAttacks();
  revalidatePath("/hub/logs");
  return { ok: true };
}

export async function resolveEvent(id: number): Promise<{ ok?: true; error?: string }> {
  const user = await requireSuperAdmin();
  if (!user) return { error: "Only Hub super administrators can resolve events." };
  const { error } = await createAdminClient()
    .from("platform_events")
    .update({ resolved_at: new Date().toISOString(), resolved_by: user.id })
    .eq("id", id)
    .is("resolved_at", null);
  if (error) return { error: error.message };
  revalidatePath("/hub/logs");
  return { ok: true };
}

/** Email today's report now (the same one the 08:00 schedule sends), with the PDF copy. */
export async function emailDigestNow(): Promise<{ ok?: true; sent?: number; error?: string }> {
  const user = await requireSuperAdmin();
  if (!user) return { error: "Only Hub super administrators can send the report." };
  try {
    const res = await sendDigest();
    if (!res.sent.length) return { error: "The email could not be sent. Check MAILTRAP_SENDING_TOKEN." };
    return { ok: true, sent: res.sent.length };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
