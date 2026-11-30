"use client";

import { LANGUAGE_META, SUPPORTED, type Language } from "./translations";

/**
 * The chosen language as an external store.
 *
 * It was previously read from localStorage inside a mount effect, which meant
 * an extra render pass on every page load (and a brief flash of English).
 * Exposing it as a subscribable store lets components read it with
 * useSyncExternalStore: the server snapshot is "en", the client snapshot is the
 * real preference, and no setState-in-effect is needed.
 */

const LS_KEY = "whrd-language";
export const COOKIE_KEY = "whrd-lang";

const listeners = new Set<() => void>();
let cached: Language | null = null;

/** The language cookie, which the server renders with too (lib/i18n/server.ts). */
export function cookieLanguage(): Language | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([a-z]{2})`));
  return m && SUPPORTED.includes(m[1] as Language) ? (m[1] as Language) : null;
}

/** The browser's own language, for a first visit with no choice made yet. */
export function browserLanguage(): Language {
  const browser = (typeof navigator !== "undefined" && navigator.language?.toLowerCase()) || "en";
  return (SUPPORTED.find((l) => browser.startsWith(l)) ?? "en") as Language;
}

function detect(): Language {
  if (typeof window === "undefined") return "en";
  // The cookie first: it is what the server rendered this page in, so the two agree.
  const fromCookie = cookieLanguage();
  if (fromCookie) return fromCookie;
  try {
    const saved = localStorage.getItem(LS_KEY) as Language | null;
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {
    /* private mode */
  }
  return browserLanguage();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LS_KEY) {
      cached = null;
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Cached so repeated snapshot reads are referentially stable. */
export function getSnapshot(): Language {
  if (cached === null) cached = detect();
  return cached;
}

export function getServerSnapshot(): Language {
  return "en";
}

export function writeLanguage(lang: Language) {
  cached = lang;
  try {
    localStorage.setItem(LS_KEY, lang);
  } catch {
    /* ignore */
  }
  // Read synchronously by getServerLanguage() during the router refresh that
  // follows, so server-rendered strings switch in the same pass.
  document.cookie = `${COOKIE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  const meta = LANGUAGE_META[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = meta.rtl ? "rtl" : "ltr";
  listeners.forEach((l) => l());
}
