/**
 * Creates one account per kind of sign-up through the real sign-up page, and records them in
 * .e2e-out/accounts.json. Roles beyond what sign-up gives (chapter member, CBO admin, Hub super
 * admin, reporting admin, responder) are then granted in the test branch's database by SQL;
 * see scripts/e2e/README.md.
 *
 *   E2E_PASSWORD=... node scripts/e2e/accounts.mjs
 */
import { randomBytes } from "node:crypto";
import { BASE, browser, contextFor, record, saveResults, loadAccounts, saveAccounts, watch } from "./lib.mjs";

const password = process.env.E2E_PASSWORD;
if (!password) throw new Error("Set E2E_PASSWORD");
const tag = randomBytes(3).toString("hex");
const email = (role) => `e2e.${role}.${tag}@example.com`;
const accounts = loadAccounts();
const b = await browser();

async function emailSignup(role, kind, name) {
  const ctx = await contextFor(b);
  const page = await ctx.newPage();
  const errors = watch(page);
  try {
    await page.goto(BASE + "/signup", { waitUntil: "load" });
    if (kind === "member") await page.getByRole("radio").nth(1).click();
    if (name) await page.fill('input[name="fullName"]', name);
    await page.fill('input[name="email"]', email(role));
    await page.fill('input[name="password"]', password);
    await page.press('input[name="password"]', "Enter");
    await page.waitForURL((u) => !u.pathname.startsWith("/signup"), { timeout: 60000 });
    let landed = new URL(page.url()).pathname;
    if (kind === "member") {
      if (landed !== "/onboarding") throw new Error(`member landed on ${landed}, not /onboarding`);
      await page.locator('input[type="checkbox"]').first().check();
      for (let i = 0; i < 3; i++) {
        await page.getByRole("button", { name: /^\s*Continue/ }).click();
        await page.waitForTimeout(400);
      }
      await page.getByRole("button", { name: /Finish and enter the Hub/ }).click();
      await page.waitForURL((u) => u.pathname === "/dashboard", { timeout: 60000 });
      landed = "/dashboard";
    }
    accounts[role] = { email: email(role), password, kind };
    record(role, `sign up as ${kind} (landed on ${landed})`, errors.length === 0, errors.join(" | "));
  } catch (e) {
    record(role, `sign up as ${kind}`, false, `${e.message} ${errors.join(" | ")}`);
    await page.screenshot({ path: `.e2e-out/signup-${role}.png` }).catch(() => {});
  }
  await ctx.close();
}

async function anonymousSignup() {
  const ctx = await contextFor(b);
  const page = await ctx.newPage();
  const errors = watch(page);
  try {
    await page.goto(BASE + "/signup", { waitUntil: "load" });
    await page.getByRole("radio").nth(2).click();
    await page.fill("#anon-password", password);
    await page.press("#anon-password", "Enter");
    const code = page.locator("code").first();
    await code.waitFor({ timeout: 60000 });
    const username = (await code.innerText()).trim();
    accounts.anonymous = { username, email: `${username}@whrdhub.local`, password, kind: "anonymous" };
    record("anonymous", `sign up anonymously (username ${username})`, errors.length === 0, errors.join(" | "));
  } catch (e) {
    record("anonymous", "sign up anonymously", false, `${e.message} ${errors.join(" | ")}`);
  }
  await ctx.close();
}

// Reporter-only, a member without a chapter, and accounts that SQL turns into staff roles.
await emailSignup("reporter", "reporter");
await emailSignup("member", "member", "E2E Member");
await emailSignup("chaptermember", "member", "E2E Chapter Member");
await emailSignup("cboadmin", "member", "E2E CBO Admin");
await emailSignup("hubadmin", "member", "E2E Hub Admin");
await emailSignup("reportadmin", "reporter");
await emailSignup("responder", "reporter");
await anonymousSignup();

saveAccounts(accounts);
await b.close();
saveResults("signup");
