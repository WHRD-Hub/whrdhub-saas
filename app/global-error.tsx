"use client";

import { useEffect } from "react";
import { reportClientError } from "@/components/monitoring/error-watcher";

/**
 * Shown when even the root layout fails. It replaces the whole document, so it carries its own
 * <html>, <body> and plain styles. The crash goes to the platform log (/hub/logs).
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    reportClientError("crash", `Whole site: ${error.message || "the layout crashed"}`, { stack: error.stack, digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#faf8fc", color: "#1d1530" }}>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ maxWidth: 420, textAlign: "center", background: "#fff", border: "1px solid #e7e2ef", borderRadius: 16, padding: 24 }}>
            <h1 style={{ fontSize: 18, margin: 0 }}>The Hub ran into a problem</h1>
            <p style={{ fontSize: 14, color: "#6b6480" }}>
              It has been reported to the Hub team automatically. If you need help now, you can still report abuse at /report.
            </p>
            <button
              type="button"
              onClick={() => retry()}
              style={{ marginTop: 8, height: 40, padding: "0 16px", borderRadius: 12, border: 0, background: "#734E9E", color: "#fff", fontWeight: 700, cursor: "pointer" }}
            >
              Try again
            </button>
            {error.digest && <p style={{ marginTop: 16, fontSize: 11, color: "#6b6480" }}>Reference: {error.digest}</p>}
          </div>
        </main>
      </body>
    </html>
  );
}
