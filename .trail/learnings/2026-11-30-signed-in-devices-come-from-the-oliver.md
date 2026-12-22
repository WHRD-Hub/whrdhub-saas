---
title: "Signed-in devices come from the app's own record, because sign-in runs on the server"
author: Oliver
date: 2026-11-30
branch: fix/e2e-findings
cost: { minutes: 36, tokens: 201973 }
id: l-ac93cd2a
scope: repo
status: active
src: agent
touches:
  - scripts/e2e/accounts.mjs
  - scripts/e2e/crawl.mjs
  - scripts/e2e/lib.mjs
  - scripts/e2e/actions.mjs
  - app/actions/content.ts
  - instrumentation.ts
  - scripts/e2e/features.mjs
  - app/api/chat/route.ts
  - app/actions/sessions.ts
  - scripts/e2e/README.md
---

## Decided
People sign in through a server action, so Neon Auth records the server itself as the device: user agent "node" and the server's own address. On 30 Nov 2026 six of eight live member sessions in production looked like that, and every device list read "Unrecognised device". The app now writes the visitor's real browser and address at sign-in and sign-up, keyed by a SHA-256 of the session token (never the token), and the device list prefers it.

## Tried and ruled out
- Passing the browser's headers to auth.signIn.email: @neon/auth 0.8.2 builds its own headers on server calls and drops fetchOptions (`fetchOptions: _fetchOptions` in dist/server.js), so nothing can be forwarded that way.
- Moving sign-in to the browser: a much larger change to the login and rate-limit flow for the same result.

## Watch out
- Sessions created before this change still have "node"; the list shows them as "Unrecognised device" rather than naming the server.
- The new table needs `neon data-api refresh-schema` after the SQL is applied, or writes fail with "Could not find the table ... in the schema cache" (caught and logged, so sign-in still works).

In the code: supabase/027_session_devices.sql, lib/auth/session-device.ts (rememberDevice, devicesFor), lib/supabase/server.ts signInWithPassword, app/actions/auth.ts sign-up, app/actions/sessions.ts listSessions.
