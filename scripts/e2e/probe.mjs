/** Lists the buttons, links and fields on a page as a role: node scripts/e2e/probe.mjs <role> <path> ... */
import { BASE, browser, contextFor, loadAccounts, signIn } from "./lib.mjs";
const [role, ...paths] = process.argv.slice(2);
const a = loadAccounts(); const b = await browser();
const ctx = await contextFor(b, { storageState: role === "visitor" ? undefined : await signIn(b, a[role].email, a[role].password) });
const page = await ctx.newPage();
for (const p of paths) {
  await page.goto(BASE + p, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(800);
  const info = await page.evaluate(() => {
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight);
    const main = document.querySelector("main") || document.body;
    const txt = (e) => (e.innerText || e.getAttribute("aria-label") || e.value || "").trim().replace(/\s+/g, " ").slice(0, 50);
    return {
      h: [...main.querySelectorAll("h1,h2,h3")].filter(vis).map(txt).slice(0, 12),
      buttons: [...new Set([...main.querySelectorAll("button")].filter(vis).map(txt))].slice(0, 40),
      links: [...new Set([...main.querySelectorAll("a")].filter(vis).map((e) => `${txt(e)} -> ${e.getAttribute("href")}`))].slice(0, 25),
      fields: [...main.querySelectorAll("input,textarea,select")].filter((e) => vis(e) || e.type === "file").map((e) => `${e.tagName.toLowerCase()}[${e.type || ""}] id=${e.id} name=${e.name} ph=${e.placeholder || ""}`).slice(0, 30),
    };
  });
  console.log(`\n=== ${role} ${p} -> ${page.url().replace(BASE, "")}\n` + JSON.stringify(info, null, 1));
}
await b.close();
