---
title: "Every interface string goes through a per-area dictionary in six languages, chosen by one cookie"
author: Oliver
date: 2026-11-30
branch: feat/translate-everywhere
cost: { minutes: 47, tokens: 469689 }
id: l-c014706a
scope: repo
status: active
src: agent
touches:
  - app/blog/page.tsx
  - "app/counties/[slug]/page.tsx"
  - lib/i18n/messages/county.ts
  - "app/blog/[slug]/page.tsx"
  - app/newsletter/page.tsx
  - app/organizations/page.tsx
  - app/resources/page.tsx
  - lib/i18n/locale.ts
  - lib/i18n/messages/library.ts
  - lib/resource-types.ts
---

## Decided
Oliver asked for the whole site to follow the chosen language (English, Swahili, French, Portuguese, German, Arabic). Interface text lives in one dictionary per area, English plus the five translations side by side; TypeScript refuses a missing line. Server components and server actions use getMessages(dict); client components use useMessages(dict). The whrd-lang cookie decides for both: the root layout reads it, sets <html lang dir> (Arabic right to left) and hands it to LanguageProvider so client components render in it from the first paint. A first visit writes the browser's language to the cookie and refreshes once.

Values saved in the database and compared in code stay English (femtorship focus areas and qualities, resource kinds); only their labels are translated, looked up by the English value.

People's words (posts, stories, bios, document titles) are not translated. Long organisation-specific text (county network descriptions, staff roles and bios) and the three policies are edited per language in edit mode instead of being machine-guessed: EditableText saves "<id>.<lang>" (English keeps the plain id), EditableDocument does the same for whole policies and falls back to English with a translated note.

In the code: lib/i18n/dictionary.ts, messages.ts, server.ts, locale.ts (dates), lib/i18n/messages/*.ts; components/site-edit/editable-text.tsx, editable-document.tsx, policy-markdown.tsx; app/layout.tsx, app/providers.tsx.

## Watch out
- Never decide UI from the text of a message (the reset page used .includes("expired")); return a flag instead.
- A catch (e) inside an action that also names its messages e shadows them; name the caught value something else.
- Use logical CSS (ms/me/ps/pe/start/end, rtl:rotate-180 on arrows) in new markup so Arabic lays out correctly.
- Still in English after the first pass (30 Nov 2026): the feed components, the member area, the Hub console, emails, and page <title>/description metadata.
