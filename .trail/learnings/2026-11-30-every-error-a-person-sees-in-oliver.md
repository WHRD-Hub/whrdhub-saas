---
title: "Every error a person sees in the browser is logged, and red text counts as an error unless marked otherwise"
author: Oliver
date: 2026-11-30
branch: feat/log-user-errors
cost: { minutes: 8, tokens: 65211 }
id: l-cfc973c3
scope: repo
status: active
src: agent
touches:
  - lib/monitoring/client-errors.ts
  - app/api/logs/client/route.ts
  - components/monitoring/error-watcher.tsx
  - components/ui/toast.tsx
  - components/ui/pill.tsx
  - app/providers.tsx
  - app/error.tsx
  - app/global-error.tsx
---

## Decided
Oliver asked for every error a user meets to be logged, toasts included. A watcher in the root providers sends them to the platform log (kind "error"; sources toast, shown, browser, crash), grouped by route and message with a hit count. "Shown" means an element with role="alert", or text-rose/red-600/700, that appears after the page has settled (1.5 s after load and after each navigation). Text already on the page when it loads is not reported; server errors are logged on the server. Messages are scrubbed of email addresses and phone numbers; the signed-in account id is kept so a super admin can follow up.

In the code: components/monitoring/error-watcher.tsx, app/api/logs/client/route.ts, lib/monitoring/client-errors.ts, app/error.tsx, app/global-error.tsx (props are error and retry in this Next version, not reset).

## Watch out
- Red text that is not an error (a status label, a danger button's caption) must carry data-no-error-log, or sit in a button, link or label. Pill and the toaster already do.
- In its first minutes it found two real hydration failures on /report: Field ids from a module counter (now useId) and VoiceInput deciding MediaRecorder support during render (now useSyncExternalStore with a server value of false). Hydration errors reach window "error", so they are logged in production too.
