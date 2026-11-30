"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { reportClientError } from "@/components/monitoring/error-watcher";

/**
 * Shown when a page crashes. The crash goes to the platform log (/hub/logs) so the Hub sees
 * it without anyone having to report it.
 */
export default function PageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    reportClientError("crash", error.message || "The page crashed", { stack: error.stack, digest: error.digest });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div data-no-error-log className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-black text-ink">Something went wrong on this page</h1>
        <p className="mt-1 text-sm text-muted">
          It has been reported to the Hub team automatically. Try again, or go back to the home page.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => retry()} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple px-4 text-sm font-bold text-white hover:bg-purple-600">
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:bg-purple-050">
            Home
          </Link>
        </div>
        {error.digest && <p className="mt-4 text-[11px] text-muted">Reference: {error.digest}</p>}
      </div>
    </div>
  );
}
