"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Mail, RefreshCw } from "lucide-react";
import { emailDigestNow, resolveEvent, runChecksNow } from "@/app/actions/logs";

export function RunChecksButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-rose-600">{error}</span>}
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => {
          setError(null);
          const res = await runChecksNow();
          if (res.error) setError(res.error);
          router.refresh();
        })}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink hover:bg-purple-050 disabled:opacity-50"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        {pending ? "Checking" : "Run checks now"}
      </button>
    </div>
  );
}

export function ResolveButton({ id }: { id: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => { await resolveEvent(id); router.refresh(); })}
      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-semibold text-ink hover:bg-purple-050 disabled:opacity-50"
      title="Mark as dealt with"
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Resolve
    </button>
  );
}

export function EmailDigestButton() {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="flex items-center gap-2">
      {note && <span className={note.ok ? "text-xs text-emerald-700" : "text-xs text-rose-600"}>{note.text}</span>}
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => {
          setNote(null);
          const res = await emailDigestNow();
          setNote(res.error ? { ok: false, text: res.error } : { ok: true, text: "Sent, with the PDF attached." });
        })}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink hover:bg-purple-050 disabled:opacity-50"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        {pending ? "Sending" : "Email today's report"}
      </button>
    </div>
  );
}
