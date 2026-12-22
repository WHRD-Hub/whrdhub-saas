/**
 * The things people do, as the role that does them, in the order that makes them depend on each
 * other: a visitor reports anonymously, a reporter reports signed in, a member asks to join a
 * chapter and its CBO admin approves, a chapter member posts, writes a story, comments and
 * supports, a Hub super admin reviews, pins and moderates, staff triage the report.
 *
 *   node scripts/e2e/actions.mjs [flow ...]
 */
import { BASE, browser, contextFor, record, saveResults, loadAccounts, signIn, watch, OUT } from "./lib.mjs";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const accounts = loadAccounts();
const stateFile = join(OUT, "flow-state.json");
const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : {};
const keep = () => writeFileSync(stateFile, JSON.stringify(state, null, 2));
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
const b = await browser();
const sessions = {};

async function as(role, fn, name) {
  let storageState;
  if (role !== "visitor") {
    sessions[role] ??= await signIn(b, accounts[role].email, accounts[role].password);
    storageState = sessions[role];
  }
  const ctx = await contextFor(b, { storageState });
  const page = await ctx.newPage();
  const errors = watch(page);
  try {
    const note = await fn(page);
    record(role, name, errors.length === 0, errors.length ? errors.slice(0, 3).join(" | ") : note ?? "");
  } catch (e) {
    record(role, name, false, `${e.message.split("\n")[0]} ${errors.slice(0, 2).join(" | ")}`);
    await page.screenshot({ path: join(OUT, `fail-${role}-${name.replace(/[^a-z0-9]+/gi, "-").slice(0, 50)}.png`), fullPage: true }).catch(() => {});
  }
  await ctx.close();
}

const go = (page, path) => page.goto(BASE + path, { waitUntil: "load", timeout: 60000 });
const toastOrText = (page, re, timeout = 20000) => page.getByText(re).first().waitFor({ timeout });

async function fillReport(page, { anonymous, marker }) {
  await go(page, "/report");
  // A first visit is asked which language to use; answer it as a visitor would.
  const english = page.locator("button:visible", { hasText: "English" }).first();
  if (await english.waitFor({ timeout: 5000 }).then(() => true, () => false)) await english.click();
  await page.getByRole("button", { name: "GBV", exact: true }).click();
  await page.locator("#field-description").fill(`${marker} E2E test report. Someone has been sending threatening messages for weeks.`);
  await page.locator("#field-county").selectOption("Kisumu");
  await page.getByRole("button", { name: "Unknown", exact: true }).click();
  if (anonymous) await page.locator("#field-password").fill(accounts.reporter.password);
  await page.getByRole("button", { name: /Submit report securely/ }).click();
}

const flows = {
  async visitorReport() {
    await as("visitor", async (page) => {
      const marker = `[E2E-${stamp}-anon]`;
      await fillReport(page, { anonymous: true, marker });
      await page.waitForURL(/\/report\/success/, { timeout: 90000 });
      const u = new URL(page.url());
      state.anonReport = { username: u.searchParams.get("u"), reportId: u.searchParams.get("rid"), marker };
      keep();
      return `username ${state.anonReport.username}`;
    }, "file a report anonymously from /report");
  },

  async reporterReport() {
    await as("reporter", async (page) => {
      const marker = `[E2E-${stamp}-reporter]`;
      await fillReport(page, { anonymous: false, marker });
      await page.waitForURL(/\/dashboard\/reports/, { timeout: 90000 });
      await page.getByText(/ref|report/i).first().waitFor();
      const link = page.locator('a[href^="/dashboard/reports/"]').first();
      await link.waitFor({ timeout: 20000 });
      state.reporterReportId = (await link.getAttribute("href")).split("/").pop();
      keep();
      await link.click();
      await page.waitForURL(/\/dashboard\/reports\/.+/);
      return `report ${state.reporterReportId}`;
    }, "file a report signed in, then open it from My Reports");
  },

  async memberJoinRequest() {
    await as("member", async (page) => {
      await go(page, "/dashboard/network/join");
      const card = page.locator("li, article, div").filter({ hasText: "Kisumu Women Defenders Network" }).filter({ has: page.getByRole("button", { name: /Ask to join/ }) }).last();
      await card.getByRole("button", { name: /Ask to join/ }).click();
      await page.getByRole("textbox", { name: "Message to the network admins" }).fill("E2E test: please let me in.");
      await page.getByRole("button", { name: /Send request/ }).click();
      await toastOrText(page, /Request sent|Awaiting approval/);
    }, "ask to join a chapter");
  },

  async memberCannotPost() {
    await as("member", async (page) => {
      await go(page, "/dashboard/compose");
      const body = await page.locator("body").innerText();
      if (!/join|network|chapter/i.test(body)) throw new Error("compose page did not explain that posting needs a chapter");
    }, "compose without a chapter explains that a chapter is needed");
  },

  async cboApproves() {
    await as("cboadmin", async (page) => {
      await go(page, "/dashboard/network");
      const row = page.locator("li, tr, div").filter({ hasText: "E2E Member" }).filter({ has: page.getByRole("button", { name: /Approve/ }) }).last();
      await row.getByRole("button", { name: /Approve/ }).click();
      await toastOrText(page, /Approved/);
    }, "approve a membership request");
  },

  async memberProfileAndFemtorship() {
    await as("member", async (page) => {
      await go(page, "/profile");
      await page.locator("#pf-title").fill("E2E tester");
      await page.getByRole("button", { name: /Save changes/ }).first().click();
      await toastOrText(page, /Saved/);
    }, "update profile");
    await as("member", async (page) => {
      await go(page, "/mentorship");
      const yes = page.getByRole("button", { name: "Yes", exact: true });
      if (await yes.count()) await yes.first().click();
      const save = page.getByRole("button", { name: /Save answers|Save changes/ });
      if (!(await save.count())) return "no femtorship form on /mentorship";
      await save.first().click();
      await toastOrText(page, /Saved/);
    }, "save femtorship answers");
  },

  async chapterMemberPosts() {
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/compose");
      await page.locator("textarea").first().fill(`[E2E-${stamp}] Our training in Kisumu went well this week.`);
      await page.getByRole("button", { name: /^(Submit for review|Submit|Publish)$/ }).first().click();
      await toastOrText(page, /Sent to the Hub for review|Published. It is live/, 30000);
      state.postMarker = `[E2E-${stamp}]`;
      keep();
    }, "write a post for review");
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/compose");
      await page.getByRole("button", { name: /Write a story/ }).first().click();
      await page.getByPlaceholder("The headline of your story").fill(`E2E story ${stamp}`);
      await page.locator(".ProseMirror").first().click();
      await page.keyboard.type("This is an end-to-end test story with enough words to pass the length check for submission.");
      await page.getByRole("button", { name: /Submit for review/ }).click();
      await toastOrText(page, /Sent to the Hub for review/, 30000);
      state.storyTitle = `E2E story ${stamp}`;
      keep();
    }, "write a story for review");
  },

  async hubReviews() {
    await as("hubadmin", async (page) => {
      await go(page, "/hub/posts");
      await page.getByText(state.postMarker ?? "[E2E-").first().click();
      await page.waitForURL(/\/hub\/posts\/.+/);
      await page.getByRole("button", { name: /Approve & publish|Publish/ }).first().click();
      await page.waitForURL(/\/hub\/posts$/, { timeout: 30000 });
    }, "approve and publish a post");
    await as("hubadmin", async (page) => {
      await go(page, "/hub/blogs");
      await page.getByText(state.storyTitle ?? "E2E story").first().click();
      await page.waitForURL(/\/hub\/blogs\/.+/);
      await page.getByRole("button", { name: /Approve & publish|Publish/ }).first().click();
      await page.waitForURL(/\/hub\/blogs$/, { timeout: 30000 });
    }, "approve and publish a story");
  },

  async feedInteractions() {
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/feed");
      const post = page.locator("article").filter({ hasText: state.postMarker ?? "[E2E-" }).first();
      await post.waitFor({ timeout: 30000 });
      await post.getByRole("button", { name: /Support/ }).click();
      await page.waitForTimeout(800);
      await post.getByRole("button", { name: /Comment/ }).click();
      await post.getByPlaceholder(/Write a comment/).fill("E2E comment");
      await post.getByRole("button", { name: "Post comment" }).click();
      await post.getByText("E2E comment").waitFor({ timeout: 20000 });
    }, "support and comment on the published post");
    await as("visitor", async (page) => {
      await go(page, "/blog");
      await page.getByText(state.storyTitle ?? "E2E story").first().click();
      await page.waitForURL(/\/blog\/.+/);
      await page.getByText(/end-to-end test story/).waitFor();
    }, "read the published story on the public blog");
  },

  async hubPinAndModerate() {
    await as("hubadmin", async (page) => {
      await go(page, "/hub/posts");
      await page.getByText(state.postMarker ?? "[E2E-").first().click();
      await page.getByRole("button", { name: /^Pin$/ }).click();
      await toastOrText(page, /Pinned/);
      await page.getByRole("button", { name: /^Unpin$/ }).click();
      await toastOrText(page, /Unpinned/);
    }, "pin and unpin a post");
    await as("hubadmin", async (page) => {
      await go(page, "/hub/logs");
      await page.getByRole("button", { name: /Run checks now/ }).click();
      await page.getByText(/Last check/).waitFor({ timeout: 45000 });
    }, "run platform checks from the logs page");
  },

  async staffTriage() {
    const id = state.reporterReportId;
    if (!id) { record("reportadmin", "triage the signed-in report", false, "no report from the reporter flow"); return; }
    for (const role of ["reportadmin", "responder", "hubadmin"]) {
      await as(role, async (page) => {
        await go(page, `/hub/reporting/reports/${id}`);
        await page.getByText(state.reporterReportId ? "Kisumu" : "").first().waitFor({ timeout: 30000 });
        const body = await page.locator("body").innerText();
        if (!/threatening messages/i.test(body)) throw new Error("the report's description is not shown (decryption?)");
      }, "open the new report in the reporting console");
    }
    await as("reportadmin", async (page) => {
      await go(page, `/hub/reporting/reports/${id}`);
      const sel = page.locator("select").filter({ has: page.locator("option", { hasText: "Select service..." }) }).first();
      if (!(await sel.count())) return "no services to assign";
      const options = await sel.locator("option").allInnerTexts();
      if (options.length < 2) return "no services in the directory";
      await sel.selectOption({ index: 1 });
      await page.getByRole("button", { name: /Assign/ }).first().click();
      await page.waitForTimeout(2500);
    }, "assign a support service to the report");
  },

  async anonymousSeesReport() {
    const anon = state.anonReport;
    if (!anon?.username) { record("anonymous-new", "see own report", false, "no anonymous report"); return; }
    const storage = await signIn(b, `${anon.username}@whrdhub.local`, accounts.reporter.password);
    const ctx = await contextFor(b, { storageState: storage });
    const page = await ctx.newPage();
    const errors = watch(page);
    try {
      await go(page, "/dashboard/reports");
      await page.locator('a[href^="/dashboard/reports/"]').first().waitFor({ timeout: 20000 });
      record("anonymous-new", "sign in with the new username and see the report", errors.length === 0, errors.join(" | "));
    } catch (e) {
      record("anonymous-new", "sign in with the new username and see the report", false, e.message);
    }
    await ctx.close();
  },

  async declineAndResubmit() {
    const title = `E2E declined story ${stamp}`;
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/compose");
      await page.getByRole("button", { name: /Write a story/ }).first().click();
      await page.getByPlaceholder("The headline of your story").fill(title);
      await page.locator(".ProseMirror").first().click();
      await page.keyboard.type("A story the Hub will send back with a note, so the author can fix it and resubmit.");
      await page.getByRole("button", { name: /Submit for review/ }).click();
      await toastOrText(page, /Sent to the Hub for review/, 30000);
    }, "write a story that will be declined");
    await as("hubadmin", async (page) => {
      await go(page, "/hub/blogs");
      await page.getByText(title).first().click();
      await page.getByRole("button", { name: /^\s*Decline\s*$/ }).click();
      await page.locator("textarea").last().fill("E2E: please add the date of the training.");
      await page.getByRole("button", { name: /Confirm decline/ }).click();
      await page.waitForURL(/\/hub\/blogs$/, { timeout: 30000 });
    }, "decline a story with a note");
    await as("chaptermember", async (page) => {
      await go(page, "/profile?section=activity&tab=stories");
      const row = page.locator("li, div").filter({ hasText: title }).filter({ has: page.getByRole("link", { name: /Revise/ }) }).last();
      await row.getByRole("link", { name: /Revise/ }).click();
      await page.waitForURL(/\/dashboard\/write\/.+/, { timeout: 30000 });
      await page.getByText(/please add the date/).waitFor();
      await page.locator(".ProseMirror").first().click();
      await page.keyboard.press("End");
      await page.keyboard.type(" It took place on 28 November.");
      await page.getByRole("button", { name: /Submit for review/ }).click();
      await page.waitForURL(/\/profile/, { timeout: 30000 });
    }, "see the decline note, edit and resubmit the story");
  },

  async notifications() {
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/notifications");
      const btn = page.getByRole("button", { name: /Mark all read/ });
      if (!(await btn.count())) return "nothing unread";
      await btn.click();
      await btn.waitFor({ state: "detached", timeout: 15000 });
    }, "mark all notifications read");
  },

  async commentDelete() {
    await as("chaptermember", async (page) => {
      await go(page, "/dashboard/feed");
      const post = page.locator("article").filter({ hasText: state.postMarker ?? "[E2E-" }).first();
      await post.waitFor({ timeout: 30000 });
      await post.getByRole("button", { name: /Comment/ }).first().click();
      await post.getByPlaceholder(/Write a comment/).fill("E2E comment to delete");
      await post.getByRole("button", { name: "Post comment" }).click();
      const c = post.locator("li, div").filter({ hasText: "E2E comment to delete" }).filter({ has: page.getByRole("button", { name: /Delete/ }) }).last();
      await c.waitFor({ timeout: 20000 });
      page.once("dialog", (d) => d.accept());
      await c.getByRole("button", { name: /Delete/ }).click();
      await post.getByText("E2E comment to delete").waitFor({ state: "detached", timeout: 20000 });
    }, "write and delete a comment");
  },

  async orgVerify() {
    await as("hubadmin", async (page) => {
      await go(page, "/hub/organizations");
      await page.getByText("E2E Pending Organisation").first().click();
      await page.waitForURL(/\/hub\/organizations\/.+/, { timeout: 30000 });
      await page.getByRole("button", { name: /^\s*Verify\s*$/ }).click();
      await page.getByText(/Verified/).first().waitFor({ timeout: 20000 });
      await page.waitForTimeout(2500);
      await go(page, "/organizations");
      await page.getByText("E2E Pending Organisation").waitFor({ timeout: 20000 });
    }, "verify a new organisation, which then appears publicly");
  },

  async moderation() {
    await as("hubadmin", async (page) => {
      await go(page, "/hub/moderation");
      const row = page.locator("li, tr, div").filter({ hasText: "E2E Chapter Member" }).filter({ has: page.getByRole("button", { name: /Suspend/ }) }).last();
      if (!(await row.count())) return "E2E Chapter Member not listed on moderation";
      await row.getByRole("button", { name: /Suspend/ }).click();
      await page.locator("textarea").last().fill("E2E test suspension.");
      await page.getByRole("button", { name: /^\s*Suspend\s*$/ }).last().click();
      await page.getByRole("button", { name: /Lift suspension/ }).first().waitFor({ timeout: 20000 });
      await page.getByRole("button", { name: /Lift suspension/ }).first().click();
      await page.waitForTimeout(2000);
    }, "suspend a member and lift it");
  },

  async adminRemoveAndRestore() {
    await as("hubadmin", async (page) => {
      await go(page, "/dashboard/feed");
      const post = page.locator("article").filter({ hasText: state.postMarker ?? "[E2E-" }).first();
      await post.waitFor({ timeout: 30000 });
      await post.getByRole("button", { name: "Post options" }).click();
      page.once("dialog", (d) => d.accept());
      await page.getByRole("button", { name: /Remove as Hub admin/ }).click();
      await toastOrText(page, /Removed from the feed/);
      await go(page, "/hub/deleted");
      const row = page.locator("li, tr, div").filter({ hasText: state.postMarker ?? "[E2E-" }).filter({ has: page.getByRole("button", { name: /Restore/ }) }).last();
      await row.getByRole("button", { name: /Restore/ }).click();
      await page.waitForTimeout(2500);
    }, "remove a post as Hub admin and restore it");
  },

  async editModeText() {
    await as("hubadmin", async (page) => {
      await go(page, "/edit-site?next=/about");
      const h = page.getByRole("textbox", { name: "Edit text: about.protecting-the-women-who-protect" });
      await h.waitFor({ timeout: 30000 });
      await h.click();
      await page.keyboard.press("End");
      await page.keyboard.type(" (E2E)");
      await page.locator("body").click({ position: { x: 5, y: 400 } });
      await page.waitForTimeout(2000);
      const publish = page.getByRole("button", { name: /Publish/ }).first();
      await publish.click();
      await page.waitForTimeout(2500);
    }, "edit a heading in edit mode and publish");
    await as("visitor", async (page) => {
      await go(page, "/about");
      const h1 = await page.locator("h1").first().innerText();
      if (!h1.includes("(E2E)")) throw new Error(`published edit not shown to visitors: ${h1}`);
    }, "visitors see the published edit");
    await as("hubadmin", async (page) => {
      await go(page, "/edit-site?next=/about");
      const h = page.getByRole("textbox", { name: "Edit text: about.protecting-the-women-who-protect" });
      await h.waitFor({ timeout: 30000 });
      await h.click();
      await page.keyboard.press("Control+A");
      await page.keyboard.press("Delete");
      await page.locator("body").click({ position: { x: 5, y: 400 } });
      await toastOrText(page, /original wording/);
      await page.getByRole("button", { name: /Publish/ }).first().click();
      await page.waitForTimeout(2500);
    }, "put the original wording back and publish");
  },

  async reportDeleteRestore() {
    const id = state.reporterReportId;
    if (!id) return;
    await as("reportadmin", async (page) => {
      await go(page, `/hub/reporting/reports/${id}`);
      await page.getByRole("button", { name: /Delete report/ }).click();
      await page.locator("#del-report-reason").fill("E2E test submission.");
      await page.getByRole("button", { name: /^\s*Delete\s*$/ }).click();
      await page.waitForURL(/\/hub\/reporting\/reports$/, { timeout: 30000 });
      await go(page, "/hub/reporting/deleted");
      const row = page.locator("li, tr, div").filter({ has: page.getByRole("button", { name: /Restore/ }) }).filter({ hasText: /Kisumu/ }).last();
      await row.getByRole("button", { name: /Restore/ }).click();
      await page.waitForTimeout(2500);
      await go(page, `/hub/reporting/reports/${id}`);
      await page.getByText(/threatening messages/).waitFor({ timeout: 20000 });
    }, "delete a report and restore it");
    await as("responder", async (page) => {
      await go(page, `/hub/reporting/reports/${id}`);
      const del = page.getByRole("button", { name: /^\s*Delete/ });
      if (await del.count()) throw new Error("a responder is offered Delete");
    }, "a responder is not offered Delete");
  },

  async languageSwitch() {
    await as("member", async (page) => {
      await go(page, "/dashboard");
      await page.getByRole("button", { name: /Select language/ }).first().click().catch(() => {});
      await page.context().addCookies([{ name: "whrd-lang", value: "sw", url: BASE }]);
      await go(page, "/about");
      const h1 = await page.locator("h1").first().innerText();
      if (!/Kuwalinda/.test(h1)) throw new Error(`about page not in Swahili: ${h1}`);
    }, "language follows the cookie for a signed-in member");
  },
};

const pick = process.argv.slice(2);
for (const [name, fn] of Object.entries(flows)) if (!pick.length || pick.includes(name)) await fn();
await b.close();
saveResults(`actions${pick.length ? "-" + pick.join("-") : ""}`);
