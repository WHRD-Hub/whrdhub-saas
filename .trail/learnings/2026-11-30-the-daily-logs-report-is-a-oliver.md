---
title: "The daily logs report is a plain PDF built in code, so it only prints Western European characters"
author: Oliver
date: 2026-11-30
branch: feat/log-user-errors
cost: { minutes: 5, tokens: 45978 }
id: l-ee4baabd
scope: repo
status: active
src: agent
touches:
  - app/actions/logs.ts
  - app/api/cron/logs-digest/route.ts
  - app/hub/(community)/logs/page.tsx
  - components/hub/logs-actions.tsx
  - lib/email/send.ts
  - lib/monitoring/digest.ts
  - vercel.json
---

## Decided
The daily report (08:00 Nairobi, to tech@whrdhub.org or LOG_DIGEST_EMAILS) is built with pdf-lib and its standard Helvetica font, so no font file, browser or extra package is needed in the function. Mailtrap's send API takes the PDF as a base64 attachment.

In the code: lib/monitoring/digest.ts (buildDigest, digestPdf, sendDigest), app/api/cron/logs-digest, lib/email/send.ts (attachments), vercel.json (0 5 * * *).

## Tried and ruled out
- Rendering the PDF from HTML with a headless browser: far too heavy for a daily summary on a Vercel function.

## Watch out
- Standard PDF fonts only cover Latin-1. safe() turns curly quotes and dashes into plain ones and anything else (Swahili is fine; emoji, other scripts) into "?". If reports must show other scripts, embed a TTF with @pdf-lib/fontkit.
- Vercel Hobby runs crons once a day and only within the hour, so the email can arrive between 08:00 and 09:00.
- To test without the alias resolver: copy digest.ts to a scratch file, stub the two "@/" imports, import pdf-lib by file URL, run with node --experimental-strip-types.
