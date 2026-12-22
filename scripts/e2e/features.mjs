/**
 * The features actions.mjs does not cover: signed-in devices, the listening word list, fact-checks,
 * adding a document, femtorship suggestions, the assistant, and deleting and restoring an account.
 *
 *   E2E_IDS='{"reportId":"..."}' node scripts/e2e/features.mjs [flow ...]
 *
 * File uploads are left out on purpose: they go to the shared storage bucket, not the test branch.
 * The document test uses a link instead.
 */
import { BASE, browser, contextFor, record, saveResults, loadAccounts, signIn, watch, OUT } from "./lib.mjs";
import { join } from "node:path";

const accounts = loadAccounts();
const ids = JSON.parse(process.env.E2E_IDS || "{}");
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
const b = await browser();
const sessions = {};

async function as(role, fn, name, storageState) {
  if (!storageState && role !== "visitor") {
    sessions[role] ??= await signIn(b, accounts[role].email, accounts[role].password);
    storageState = sessions[role];
  }
  const ctx = await contextFor(b, { storageState });
  const page = await ctx.newPage();
  const errors = watch(page);
  try {
    const note = await fn(page, ctx);
    record(role, name, errors.length === 0, errors.length ? errors.slice(0, 3).join(" | ") : note ?? "");
  } catch (e) {
    record(role, name, false, `${e.message.split("\n")[0]} ${errors.slice(0, 2).join(" | ")}`);
    await page.screenshot({ path: join(OUT, `fail-${role}-${name.replace(/[^a-z0-9]+/gi, "-").slice(0, 50)}.png`), fullPage: true }).catch(() => {});
  }
  await ctx.close();
}

const go = (page, path) => page.goto(BASE + path, { waitUntil: "load", timeout: 60000 });
const seen = (page, re, timeout = 20000) => page.getByText(re).first().waitFor({ timeout });

const flows = {
  async devices() {
    await as("member", async (page) => {
      await go(page, "/profile?section=security");
      await page.getByRole("button", { name: /Sign-in & devices/ }).click();
      await seen(page, "This device");
      const list = await page.locator("main").innerText();
      if (/\bnode\b/.test(list)) throw new Error("the server is still listed as a device");
      const others = await page.getByRole("button", { name: /^\s*Sign out\s*$/ }).count();
      if (others) {
        await page.getByRole("button", { name: /Sign out everywhere else/ }).click();
        await page.getByRole("button", { name: /^\s*Sign out\s*$/ }).first().waitFor({ state: "detached", timeout: 20000 });
      }
      return `${others} other device(s) signed out`;
    }, "see signed-in devices and sign the others out");
  },

  async listeningWord() {
    const word = `e2eword${stamp}`;
    await as("reportadmin", async (page) => {
      await go(page, "/hub/reporting/listening");
      await page.getByRole("tab", { name: "Words" }).click();
      await page.getByPlaceholder("Add a word or phrase").fill(word);
      await page.getByRole("button", { name: /^\s*Add\s*$/ }).click();
      await page.getByRole("button", { name: `Mute ${word}` }).click({ timeout: 20000 });
      await page.getByRole("button", { name: `Remove ${word}` }).click();
      await page.getByRole("button", { name: `Remove ${word}` }).waitFor({ state: "detached", timeout: 20000 });
    }, "add, mute and remove a listening word");
  },

  async factCheck() {
    await as("reportadmin", async (page) => {
      await go(page, `/hub/reporting/reports/${ids.reportId}`);
      await page.getByRole("button", { name: /Verified - Credible/ }).click();
      await page.getByPlaceholder(/Describe what was checked/).fill("E2E: confirmed with the reporter by phone.");
      await page.getByRole("button", { name: /Save Fact-Check/ }).click();
      await seen(page, /saved|fact-check (recorded|saved)/i);
      await page.reload({ waitUntil: "load" });
      await seen(page, /confirmed with the reporter by phone/);
    }, "record a fact-check on a report");
  },

  async hubResource() {
    const title = `E2E document ${stamp}`;
    await as("hubadmin", async (page) => {
      await go(page, "/hub/resources/new");
      await page.getByPlaceholder("Annual Report 2026").fill(title);
      await page.getByPlaceholder("One or two lines about what is inside.").fill("A test document added by the end-to-end checks.");
      await page.getByPlaceholder("https://…/document.pdf").fill("https://example.com/e2e-document.pdf");
      await page.getByRole("button", { name: /^\s*Add document\s*$/ }).click();
      // A link that cannot be copied into storage keeps the form open with a note; otherwise it returns to the list.
      const outcome = await Promise.race([
        page.waitForURL(/\/hub\/resources$/, { timeout: 30000 }).then(() => "list"),
        seen(page, /Saved\. Some files/, 30000).then(() => "note"),
      ]);
      if (outcome === "note") {
        // Pressing the button again must update this document, not add a second one.
        await page.getByRole("button", { name: /Save changes/ }).click();
        await page.waitForTimeout(4000);
      }
      await go(page, "/resources");
      await seen(page, title);
      const copies = await page.getByText(title).count();
      if (copies > 1) throw new Error(`${copies} copies on /resources`);
      return outcome === "note" ? "saved with a note about the link" : "";
    }, "add a document by link; it shows on /resources");
  },

  async femtorship() {
    await as("hubadmin", async (page) => {
      await go(page, "/hub/femtorship");
      await page.getByRole("button", { name: /Recompute suggestions/ }).click();
      await seen(page, /suggestion|recomputed|updated|pairing/i);
    }, "recompute femtorship suggestions");
  },

  async assistant() {
    await as("member", async (page) => {
      await go(page, "/dashboard");
      await page.getByRole("button", { name: /Chat with a resource assistant/ }).click();
      const box = page.locator("textarea:visible, input[type=text]:visible").last();
      await box.fill("Where can I find legal aid in Kisumu?");
      await box.press("Enter");
      // The test server runs with the AI turned off: a plain explanation is the right answer, a crash is not.
      await page.waitForTimeout(6000);
      const dialog = await page.locator("body").innerText();
      if (/Something went wrong on this page|Application error/.test(dialog)) throw new Error("the assistant crashed the page");
      if (/OPENROUTER|not configured/i.test(dialog)) throw new Error("a member is shown a setup message");
      if (process.env.E2E_AI_OFF === "1") {
        // The panel shows its own translated message rather than the server's English text.
        if (!/Something went wrong\. Please try again\./.test(dialog)) throw new Error("no explanation when the assistant is off");
        return "AI off on the test server: the plain explanation is shown";
      }
    }, "ask the assistant a question");
  },

  async accountDeleteRestore() {
    const email = `e2e.deleteme.${stamp}@example.com`;
    const password = accounts.reporter.password;
    let state;
    await as("visitor", async (page, ctx) => {
      await go(page, "/signup");
      await page.fill('input[name="email"]', email);
      await page.fill('input[name="password"]', password);
      await page.press('input[name="password"]', "Enter");
      await page.waitForURL((u) => !u.pathname.startsWith("/signup"), { timeout: 60000 });
      state = await ctx.storageState();
    }, "sign up a throwaway account");
    await as("deleteme", async (page) => {
      await go(page, "/profile?section=privacy");
      await page.getByRole("button", { name: /Privacy & data/ }).click();
      await page.getByRole("button", { name: /Delete my account/ }).click();
      await page.locator("#del-reason").fill("E2E test of account deletion.");
      await page.locator("#del-confirm").fill("DELETE");
      await page.getByRole("button", { name: /Permanently delete/ }).click();
      await page.waitForURL(/\/\?deleted=1|\/$/, { timeout: 30000 });
    }, "delete my own account", state);
    await as("hubadmin", async (page) => {
      await go(page, "/hub/accounts");
      const row = page.locator("li, tr, div").filter({ hasText: email }).filter({ has: page.getByRole("button", { name: /Restore/ }) }).last();
      await row.waitFor({ timeout: 20000 });
      await row.getByRole("button", { name: /Restore/ }).click();
      await seen(page, "Restored.");
    }, "restore a deleted account from /hub/accounts");
    await as("visitor", async (page) => {
      await go(page, "/login");
      await page.fill('input[name="email"]', email);
      await page.fill('input[name="password"]', password);
      await page.press('input[name="password"]', "Enter");
      await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 45000 });
    }, "the restored account can sign in again");
  },
};

const pick = process.argv.slice(2);
for (const [name, fn] of Object.entries(flows)) if (!pick.length || pick.includes(name)) await fn();
await b.close();
saveResults(`features${pick.length ? "-" + pick.join("-") : ""}`);
