import { chromium } from "playwright-core";
const URL = process.argv[2];
const mode = process.argv[3] ?? "typing";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
page.on("console", (m) => logs.push(m.type() + ": " + m.text().slice(0, 120)));
page.on("pageerror", (e) => logs.push("pageerror: " + String(e).slice(0, 120)));
await page.goto(URL, { waitUntil: "load" });
await page.waitForTimeout(3000);
if (mode === "token") {
  const state = await page.evaluate(() => ({ signInVisible: !!document.querySelector("#signin-email"), bodyText: document.body.innerText.replace(/\s+/g, " ").slice(0, 110) }));
  console.log(JSON.stringify({ mode, state, logs: logs.slice(0, 6) }, null, 1));
} else {
  const focus = await page.evaluate(() => { const el = document.querySelector("#signin-email"); if (el) el.focus(); return document.activeElement === el; });
  const typed = [];
  for (const ch of ["a","d","m","i","n"]) {
    await page.keyboard.press(ch);
    await page.waitForTimeout(25);
    typed.push(await page.evaluate(() => { const el = document.querySelector("#signin-email"); return { v: el ? el.value : null, f: document.activeElement === el }; }));
  }
  console.log(JSON.stringify({ mode, focused: focus, finalValue: typed.at(-1)?.v, focusLostAfterKeystroke: typed.findIndex((t) => !t.f), steps: typed, logs: logs.slice(0, 6) }, null, 1));
}
await browser.close();
