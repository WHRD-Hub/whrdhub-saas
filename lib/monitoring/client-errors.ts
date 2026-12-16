/**
 * Errors people meet in the browser, as the browser reports them to /api/logs/client.
 * Shared by the reporter (components/monitoring/error-watcher.tsx) and the endpoint.
 */

export type ClientErrorType =
  /** An error toast (toast.error). */
  | "toast"
  /** An error message that appeared on the page: a red form message or a role="alert". */
  | "shown"
  /** An exception nothing caught, or a promise that failed with nobody handling it. */
  | "exception"
  /** A page crashed and the error page was shown instead. */
  | "crash";

export interface ClientError {
  type: ClientErrorType;
  message: string;
  /** Path the person was on, without the query string. */
  page: string;
  stack?: string;
  digest?: string;
}

/** Group pages by route: ids and numbers become placeholders, so /hub/blogs/<id> is one place. */
export function routeOf(path: string): string {
  return (path || "/")
    .replace(/[?#].*$/, "")
    .replace(/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\/|$)/gi, "/[id]")
    .replace(/\/\d+(?=\/|$)/g, "/[n]")
    .slice(0, 200) || "/";
}

/**
 * Messages can quote what someone typed. Take out what identifies a person before it is
 * stored: email addresses, phone numbers and long numbers.
 */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/\+?\d[\d\s-]{7,}\d/g, "[number]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

/** Noise every site sees, which says nothing about this one. */
export function isNoise(message: string, stack = ""): boolean {
  return (
    /^(Script error\.?|ResizeObserver loop|Non-Error promise rejection captured)/i.test(message) ||
    /AbortError|The operation was aborted|signal is aborted/i.test(message) ||
    /(chrome|moz|safari|ms-browser)-extension:\/\//i.test(stack) ||
    /NEXT_REDIRECT|NEXT_NOT_FOUND/.test(message)
  );
}
