// Signs in through the real form and reports whether the dashboard came up.
import { chromium } from "playwright-core";
const BASE = "http://localhost:5199/arabic-bus-fleet-atlas";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.screenshot({ path: "/tmp/login_after.png" });
await page.fill('input[type="email"]', "admin@wasalni.local");
await page.fill('input[type="password"]', "Wasalni!2026");
await page.click('button[type="submit"]');
await page.waitForTimeout(3500);
const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 160));
console.log("after sign-in:", text);
await page.screenshot({ path: "/tmp/login_after_signed_in.png" });
await browser.close();
