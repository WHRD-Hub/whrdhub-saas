import type { Language } from "./translations";

/**
 * Interface wording, one dictionary per area of the site (lib/i18n/messages/*.ts).
 *
 * Each dictionary is written once in English and then in every other language, side by side:
 *
 *   const en = { title: "Join the Hub", members: (n: number) => `${n} members` };
 *   export const signupMessages: Dictionary<typeof en> = { en, sw: { ... }, fr: { ... }, ... };
 *
 * TypeScript refuses to build if any language is missing a line or a function changes shape,
 * so nothing can quietly fall back to English. Use getMessages() (lib/i18n/server.ts) in server
 * components and server actions, and useMessages() (lib/i18n/messages.ts) in client components.
 */
export type Dictionary<T> = Record<Language, T>;
