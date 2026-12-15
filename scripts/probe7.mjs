import { chromium } from "playwright-core";
const URL = process.argv[2];
const t0 = Date.now();
const log = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1) + "s " + m);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("crash", () => log("PAGE CRASHED"));
page.on("pageerror", (e) => log("pageerror: " + String(e).slice(0, 150)));
page.on("console", (m) => { if (m.type() === "error") log("console error: " + m.text().slice(0, 150)); });
log("goto");
await page.goto(URL, { waitUntil: "load", timeout: 30000 }).catch((e) => log("goto fail " + String(e).slice(0, 80)));
log("loaded");
await page.waitForTimeout(2000);
log("focus: " + await page.evaluate(() => { const el = document.querySelector("#signin-email"); if (el) el.focus(); return document.activeElement === el; }).catch((e) => "eval fail " + String(e).slice(0, 60)));
for (const ch of ["a","d","m"]) {
  log("press " + ch);
  await page.keyboard.press(ch).catch((e) => log("press fail " + String(e).slice(0, 60)));
  log("value=" + await page.evaluate(() => document.querySelector("#signin-email")?.value ?? "gone").catch((e) => "eval fail " + String(e).slice(0, 60)));
}
log("done");
await browser.close();
