# End-to-end checks

Playwright scripts that use the Hub the way people do, as every role, and report what broke.
They sign up accounts, file reports, post, moderate and delete, so **never point them at
production**. Run them against a Neon branch.

## Set up a test branch

1. Create a branch of the production database (Neon console or `neon branches create`).
2. Give the branch its own Neon Auth and Data API (Neon console: Auth → Enable; Data API → Enable).
   Then run `neon data-api refresh-schema --branch <id>` after any SQL you apply to it.
3. Start a dev server on port 3100 pointed at the branch, with outward side effects turned off:

   ```sh
   export NEON_AUTH_BASE_URL=<branch auth url>
   export NEON_DATA_API_URL=<branch data api url>
   export NEXT_PUBLIC_NEON_DATA_API_URL=<branch data api url>
   # Empty these so tests send no email or push, call no AI and scrape nothing:
   export MAILTRAP_SENDING_TOKEN= OPENROUTER_API_KEY= APIFY_TOKEN= VAPID_PRIVATE_KEY=
   npx next dev -p 3100
   ```

4. Chrome must be installed (`CHROME_PATH` overrides the default Windows location).

## Run

```sh
node scripts/e2e/accounts.mjs              # sign up one account per role (writes .e2e-out/accounts.json)
# then promote them on the branch with SQL: hubadmin (is_hub_admin, user_type admin),
# reportadmin (user_type admin), responder (user_type defender), cboadmin (org_admin of a CBO)
node scripts/e2e/crawl.mjs [role ...]      # open every page as each role; checks access rules
node scripts/e2e/actions.mjs [flow ...]    # report, join, approve, post, review, moderate, triage, delete
E2E_AI_OFF=1 node scripts/e2e/features.mjs [flow ...]  # devices, listening, fact-check, documents, assistant, account deletion
```

The crawl and feature checks open detail pages by id: pass `E2E_IDS='{"reportId":"…","blogSlug":"…",…}'`
(the keys are listed at the top of `crawl.mjs`).

`probe.mjs <role> <path…>` lists a page's buttons, links and fields, which helps when writing a new step.

Results, failure screenshots and cached sign-ins land in `.e2e-out/` (ignored by git). Sign-ins are
cached for an hour because the sign-in rate limit (8 per address per 15 minutes) would otherwise
turn the tests away; on the branch, `delete from rate_limits where key like 'signin%'` resets it.

## Afterwards

Delete the test branch. File uploads are deliberately not tested: storage is shared with
production, so the document test adds a link instead.
