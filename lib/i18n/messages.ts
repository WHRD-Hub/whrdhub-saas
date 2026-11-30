"use client";

import { useLanguage } from "./context";
import type { Dictionary } from "./dictionary";

export type { Dictionary };

/** The wording of one area in the visitor's language, for a client component. */
export function useMessages<T>(dict: Dictionary<T>): T {
  return dict[useLanguage().language];
}
