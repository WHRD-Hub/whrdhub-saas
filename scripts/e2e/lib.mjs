/**
 * Shared helpers for the end-to-end checks (scripts/e2e/*.mjs).
 *
 * Run them against a Neon test branch, never production: they sign up accounts, file reports,
 * post and moderate. See scripts/e2e/README.md for how the test branch and dev server are set up.
 */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

export const BASE = process.env.E2E_BASE || "http://localhost:3100";
export const OUT = process.env.E2E_OUT || join(process.cwd(), ".e2e-out");
mkdirSync(OUT, { recursive: true });

const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

export async function browser() {
  return chromium.launch({ executablePath: CHROME, headless: process.env.E2E_HEADED !== "1" });
}

/** A context with the language cookie set, and console/page errors collected. */
export async function contextFor(b, { lang = "en", storageState } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, storageState });
  await ctx.addCookies([{ name: "whrd-lang", value: lang, url: BASE }]);
  return ctx;
}

export const results = [];
export function record(role, step, ok, detail = "") {
  results.push({ role, step, ok, detail: String(detail).slice(0, 600) });
  console.log(`${ok ? "PASS" : "FAIL"}  [${role}] ${step}${detail && !ok ? `  :: ${String(detail).slice(0, 300)}` : ""}`);
}

export function saveResults(name) {
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? `, ${failed.length} failed` : ""}`);
  return failed;
}

/** Watch a page for crashes and browser errors while a step runs. */
export function watch(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    // Noise that says nothing about this site: blocked third-party images, the old WordPress host.
    if (/compute-pressure|youtube|ytimg|googlevideo|whrdhub\.org\/wp-content|Failed to load resource: the server responded with a status of (403|404)|favicon|net::ERR_BLOCKED/i.test(t)) return;
    // The test server runs without the AI key; the assistant answering 503 is then expected.
    if (process.env.E2E_AI_OFF === "1" && /status of 503/.test(t)) return;
    errors.push(`console: ${t}`);
  });
  return errors;
}

/** Open a path and report whether it rendered cleanly. Returns the response status and final URL. */
export async function visit(page, path, { waitFor = "load" } = {}) {
  const res = await page.goto(BASE + path, { waitUntil: waitFor, timeout: 60000 });
  await page.waitForTimeout(400);
  const status = res?.status() ?? 0;
  const body = await page.locator("body").innerText().catch(() => "");
  const crashed = /Something went wrong on this page|The Hub ran into a problem|Application error|Unhandled Runtime Error|This page could not be found/i.test(body);
  return { status, url: page.url().replace(BASE, ""), crashed, body };
}

export const accountsFile = join(OUT, "accounts.json");
export function loadAccounts() {
  return existsSync(accountsFile) ? JSON.parse(readFileSync(accountsFile, "utf8")) : {};
}
export function saveAccounts(a) {
  writeFileSync(accountsFile, JSON.stringify(a, null, 2));
}

/**
 * Sign in through the real form; returns the storage state for reuse. The state is kept in
 * .e2e-out for an hour, because signing in again on every run trips the sign-in rate limit
 * (8 attempts per address per 15 minutes), which is the limit working as it should.
 */
export async function signIn(b, email, password) {
  const cache = join(OUT, `session-${email.replace(/[^a-z0-9]+/gi, "_")}.json`);
  if (existsSync(cache) && Date.now() - statSync(cache).mtimeMs < 60 * 60 * 1000) return JSON.parse(readFileSync(cache, "utf8"));
  const state = await signInFresh(b, email, password);
  writeFileSync(cache, JSON.stringify(state));
  return state;
}

async function signInFresh(b, email, password) {
  const ctx = await contextFor(b);
  const page = await ctx.newPage();
  await page.goto(BASE + "/login", { waitUntil: "load" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 45000 }), page.press('input[name="password"]', "Enter")]);
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}
