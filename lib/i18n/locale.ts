import type { Language } from "./translations";

/** The locale used to format dates and numbers for each language (Intl / toLocaleDateString). */
export const LOCALE: Record<Language, string> = {
  en: "en-KE",
  sw: "sw-KE",
  fr: "fr-FR",
  pt: "pt-PT",
  de: "de-DE",
  ar: "ar",
};
