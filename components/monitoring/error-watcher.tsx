"use client";

import { useEffect } from "react";
import type { ClientError, ClientErrorType } from "@/lib/monitoring/client-errors";

/**
 * Sends every error a person meets in the browser to the platform log (/hub/logs):
 *
 *  - error toasts (toast.error, see components/ui/toast.tsx),
 *  - error messages that appear on the page after something the person did: elements with
 *    role="alert", and red error text (text-rose-600/700, text-red-600/700),
 *  - exceptions nothing caught, and promises that failed with nobody handling them,
 *  - crashed pages (app/error.tsx and app/global-error.tsx call reportClientError).
 *
 * Each message is sent once per page view, batched, and sent with sendBeacon so it survives
 * the page closing. Text already on the page when it loaded is not reported: it was not caused
 * by something the person did, and server errors are logged on the server.
 */

const queue: ClientError[] = [];
const seen = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;

function flush() {
  timer = null;
  if (!queue.length) return;
  const body = JSON.stringify(queue.splice(0, 10));
  try {
    const sent = typeof navigator !== "undefined" && navigator.sendBeacon?.("/api/logs/client", new Blob([body], { type: "application/json" }));
    if (!sent) void fetch("/api/logs/client", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => undefined);
  } catch {
    // Logging must never cause an error of its own.
  }
  if (queue.length) timer = setTimeout(flush, 2000);
}

export function reportClientError(type: ClientErrorType, message: string, extra: { stack?: string; digest?: string } = {}) {
  if (typeof window === "undefined") return;
  const text = String(message ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 3) return;
  const page = window.location.pathname;
  const key = `${type}|${page}|${text}`;
  if (seen.has(key)) return;
  seen.add(key);
  // A page that loops on an error must not send an endless stream.
  if (seen.size > 50) return;
  queue.push({ type, message: text.slice(0, 500), page, ...extra });
  timer ??= setTimeout(flush, 1500);
}

const ERROR_TEXT = /(^|\s)(text-(rose|red)-(600|700))(\s|$)/;
const SKIP = "button, a, label, input, select, textarea, svg, [data-no-error-log]";

/** Does this element read as an error message shown to the person? */
function errorTextOf(el: Element): string | null {
  if (el.closest(SKIP)) return null;
  const isAlert = el.getAttribute("role") === "alert";
  const cls = typeof el.className === "string" ? el.className : "";
  if (!isAlert && !ERROR_TEXT.test(cls)) return null;
  // Next.js keeps an empty role="alert" for route announcements; screen-reader-only text is not shown.
  if (el.id === "__next-route-announcer__" || el.closest("next-route-announcer") || /(^|\s)sr-only(\s|$)/.test(cls)) return null;
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 3 || text.length > 400) return null;
  return text;
}

function scan(node: Node) {
  if (!(node instanceof Element)) return;
  const candidates = [node, ...Array.from(node.querySelectorAll('[role="alert"], [class*="text-rose-"], [class*="text-red-"]'))];
  for (const el of candidates) {
    const text = errorTextOf(el);
    // Report the outermost error element only, not each of its children.
    if (text && !(el.parentElement && errorTextOf(el.parentElement))) reportClientError("shown", text);
  }
}

export function ErrorWatcher() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      const err = e.error as Error | undefined;
      reportClientError("exception", err?.message || e.message, { stack: err?.stack ?? `${e.filename}:${e.lineno}:${e.colno}` });
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const r = e.reason as { message?: string; stack?: string } | string | undefined;
      const message = typeof r === "string" ? r : r?.message ?? String(r);
      reportClientError("exception", `Unhandled: ${message}`, { stack: typeof r === "object" ? r?.stack : undefined });
    };
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<{ kind: string; message: string }>).detail;
      if (d?.kind === "error") reportClientError("toast", d.message);
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("whrd-toast", onToast);

    // Watch for error messages appearing, starting after the page has settled.
    let observer: MutationObserver | null = null;
    // A new page's own content arrives as DOM changes too; let each page settle before watching.
    let lastPath = window.location.pathname;
    let settledAt = Date.now() + 1500;
    const start = setTimeout(() => {
      observer = new MutationObserver((records) => {
        if (window.location.pathname !== lastPath) {
          lastPath = window.location.pathname;
          settledAt = Date.now() + 1500;
        }
        if (Date.now() < settledAt) return;
        for (const r of records) {
          if (r.type === "childList") r.addedNodes.forEach(scan);
          else if (r.type === "characterData" && r.target.parentElement) scan(r.target.parentElement);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }, 1500);

    const onHide = () => flush();
    window.addEventListener("pagehide", onHide);
    return () => {
      clearTimeout(start);
      observer?.disconnect();
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("whrd-toast", onToast);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);
  return null;
}
