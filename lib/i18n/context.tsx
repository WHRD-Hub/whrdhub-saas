"use client";

import {
  createContext, useContext, useCallback, useEffect, useSyncExternalStore, type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  translations, LANGUAGE_META, SUPPORTED, type Language, type TranslationSchema,
} from "./translations";
import {
  subscribe, getSnapshot, writeLanguage, cookieLanguage, browserLanguage,
} from "./language-store";
import { updateLanguagePreference } from "@/app/actions/preferences";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSchema;
  isRTL: boolean;
  /** Dual-language labels were retired; kept so callers need no changes. */
  isDualLang: boolean;
  secondaryLang: Language | null;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * `initial` is the language the server rendered the page in (the whrd-lang cookie, read in the
 * root layout), so client components render in the same language from the first paint.
 */
export function LanguageProvider({ children, initial = "en" }: { children: ReactNode; initial?: Language }) {
  const router = useRouter();
  const language = useSyncExternalStore(subscribe, getSnapshot, () => initial);

  // First visit: no choice made yet. Take the browser's language, store it where the server can
  // read it, and re-render the server parts once so the whole page agrees.
  useEffect(() => {
    if (cookieLanguage()) return;
    // An earlier choice kept in this browser wins over the browser's own language.
    const lang = getSnapshot() ?? browserLanguage();
    writeLanguage(lang);
    if (lang !== initial) router.refresh();
  }, [initial, router]);

  const setLanguage = useCallback(
    (lang: Language) => {
      writeLanguage(lang);
      // A choice someone made (any switcher), so the report form's first-visit language
      // question (components/reporting/language-onboarding-modal.tsx) does not ask again.
      try { localStorage.setItem("whrd-lang-chosen", "1"); } catch { /* private mode */ }
      // Re-render server components so their strings switch immediately.
      router.refresh();
      // Fire-and-forget: persists to the profile for signed-in users so other
      // devices pick the same language up. No-op when unauthenticated.
      updateLanguagePreference(lang).catch(() => {});
    },
    [router],
  );

  const t = translations[language] as unknown as TranslationSchema;
  const isRTL = LANGUAGE_META[language].rtl;

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t, isRTL, isDualLang: false, secondaryLang: null }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}

/** Convenience hook: just the translator. */
export function useT() {
  return useLanguage().t;
}

export { LANGUAGE_META, SUPPORTED, type Language };
