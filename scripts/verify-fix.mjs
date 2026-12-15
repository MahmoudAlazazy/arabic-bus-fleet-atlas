import { chromium } from "playwright-core";
const URL = process.argv[2];
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
page.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
await page.goto(URL, { waitUntil: "load", timeout: 25000 });
await page.waitForTimeout(2000);
const reactKeys = await page.evaluate(() => ({
  body: Object.keys(document.body).filter((k) => k.startsWith("__react")),
  html: Object.keys(document.documentElement).filter((k) => k.startsWith("__react")),
  root: Object.keys(document.getElementById("root") ?? {}).filter((k) => k.startsWith("__react")),
}));
await page.click("#signin-email", { timeout: 8000 });
await page.keyboard.type("admin@wasalni.local", { delay: 15 });
await page.click("#signin-password");
await page.keyboard.type("Wasalni!2026", { delay: 15 });
const vals = await page.evaluate(() => ({ email: document.querySelector("#signin-email").value, passLen: document.querySelector("#signin-password").value.length }));
await page.screenshot({ path: "/tmp/signin-fixed.png" });
await page.click(".signin-submit");
await page.waitForTimeout(6000);
const after = await page.evaluate(() => ({ signInGone: !document.querySelector("#signin-email"), text: document.body.innerText.replace(/\s+/g, " ").slice(0, 90) }));
await page.screenshot({ path: "/tmp/dash-fixed.png" });
console.log(JSON.stringify({ reactKeys, vals, after, errs: errs.slice(0, 3) }, null, 1));
await browser.close();
