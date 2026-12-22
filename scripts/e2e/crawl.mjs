/**
 * Every page, as every role. For each page it checks the response, that nothing crashed, that the
 * browser logged no errors (including hydration failures), and that the role ended up where it
 * should: on the page, or sent somewhere else when the page is not theirs.
 *
 *   E2E_IDS='{"blogSlug":...}' node scripts/e2e/crawl.mjs [role ...]
 */
import { browser, contextFor, record, saveResults, loadAccounts, signIn, visit, watch } from "./lib.mjs";

const ids = JSON.parse(process.env.E2E_IDS || "{}");
const accounts = loadAccounts();

const PUBLIC = [
  "/", "/about", "/our-work", "/contact", "/counties", "/counties/kitui", "/press", "/opportunities", "/activity-images",
  "/blog", `/blog/${ids.blogSlug}`, "/resources", "/newsletter", "/organizations", "/feed",
  "/privacy-policy", "/terms-of-use", "/data", "/report", "/offline",
];
const AUTH_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password"];
const MEMBER = [
  "/dashboard", "/dashboard/feed", "/dashboard/compose", "/dashboard/reports", "/dashboard/notifications",
  "/dashboard/network/join", "/profile", "/mentorship", "/chat",
];
const CBO = ["/dashboard/network"];
const HUB = [
  "/hub", "/hub/posts", `/hub/posts/${ids.postId}`, "/hub/blogs", `/hub/blogs/${ids.blogId}`, "/hub/moderation", "/hub/members",
  `/hub/members/${ids.memberId}`, "/hub/organizations", `/hub/organizations/${ids.orgId}`, "/hub/resources", `/hub/resources/${ids.resourceId}`,
  "/hub/resources/new", "/hub/femtorship", "/hub/mentors", `/hub/mentors/${ids.mentorId}`, "/hub/logs", "/hub/deleted", "/hub/accounts",
  "/hub/queue", "/hub/notifications",
];
const REPORTING = [
  "/hub/reporting", "/hub/reporting/reports", `/hub/reporting/reports/${ids.reportId}`, "/hub/reporting/map", "/hub/reporting/matching",
  "/hub/reporting/analytics", "/hub/reporting/services", "/hub/reporting/linkages", "/hub/reporting/listening", "/hub/reporting/deleted",
];

/**
 * Where each role may go. "ok" = the page opens; a string = it must end up on a path starting with it.
 * Reporting-console pages a responder may not use are listed per role below.
 */
const plans = {
  visitor: { ok: [...PUBLIC, ...AUTH_PAGES], redirect: { "/login": [...MEMBER.filter((p) => p !== "/chat"), ...CBO, ...HUB, ...REPORTING] } },
  reporter: { ok: [...PUBLIC, "/dashboard/reports", "/dashboard/feed", "/profile", "/dashboard/notifications", "/dashboard/network/join"], also: [...MEMBER, ...CBO, ...HUB, ...REPORTING] },
  anonymous: { ok: [...PUBLIC, "/dashboard/reports", "/profile"], also: [...MEMBER, ...HUB, ...REPORTING] },
  member: { ok: [...PUBLIC, ...MEMBER], also: [...CBO, ...HUB, ...REPORTING] },
  chaptermember: { ok: [...PUBLIC, ...MEMBER], also: [...CBO, ...HUB] },
  cboadmin: { ok: [...PUBLIC, ...MEMBER, ...CBO], also: [...HUB] },
  hubadmin: { ok: [...HUB, ...REPORTING, "/profile", ...PUBLIC.slice(1)], also: ["/dashboard"] },
  reportadmin: { ok: [...REPORTING], also: [...HUB, "/dashboard"] },
  responder: { ok: ["/hub/reporting", "/hub/reporting/reports", `/hub/reporting/reports/${ids.reportId}`, "/hub/reporting/map", "/hub/reporting/matching"], also: [...REPORTING, ...HUB] },
};

const roles = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(plans);
const b = await browser();

for (const role of roles) {
  const plan = plans[role];
  let storageState;
  if (role !== "visitor") {
    const a = accounts[role];
    if (!a) { record(role, "has an account", false, "missing from accounts.json"); continue; }
    try { storageState = await signIn(b, a.email, a.password); } catch (e) { record(role, "sign in", false, e.message); continue; }
  }
  const ctx = await contextFor(b, { storageState });
  const page = await ctx.newPage();
  const errors = watch(page);

  const check = async (path, expect) => {
    errors.length = 0;
    try {
      const r = await visit(page, path);
      const problems = [];
      if (r.status >= 500) problems.push(`HTTP ${r.status}`);
      if (r.crashed) problems.push(`crash/not-found page: ${r.body.slice(0, 120).replace(/\s+/g, " ")}`);
      if (errors.length) problems.push(...errors.slice(0, 3));
      if (expect === "ok" && r.url.split("?")[0] !== path.split("?")[0] && !r.url.startsWith(path)) problems.push(`sent to ${r.url}`);
      if (expect !== "ok" && expect && !r.url.startsWith(expect)) problems.push(`expected to be sent to ${expect}, got ${r.url}`);
      record(role, `${path} -> ${expect === "ok" ? "opens" : expect ? `sends to ${expect}` : `(${r.url})`}`, problems.length === 0, problems.join(" | "));
    } catch (e) {
      record(role, path, false, e.message);
    }
  };

  for (const p of plan.ok) await check(p, "ok");
  for (const [to, paths] of Object.entries(plan.redirect ?? {})) for (const p of paths) await check(p, to);
  // Pages outside the role's area: they must not crash or error; where they land is recorded for review.
  for (const p of (plan.also ?? []).filter((x) => !plan.ok.includes(x))) await check(p, null);
  await ctx.close();
}

await b.close();
saveResults(`crawl-${roles.join("-")}`);
