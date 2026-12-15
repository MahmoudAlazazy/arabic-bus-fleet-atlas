// Signs in to the dashboard against the live API in a real browser and writes
// a screenshot of each screen, so the render can be looked at instead of assumed.
import { chromium } from "playwright-core";

const BASE = process.env.DASH_BASE ?? "http://localhost:5199/arabic-bus-fleet-atlas";
const shots = [
  { name: "signin", path: "/" },
  { name: "dashboard", path: "/", afterSignIn: true },
  { name: "requests", path: "/requests", afterSignIn: true },
  { name: "routes", path: "/routes", afterSignIn: true },
  { name: "drivers", path: "/drivers", afterSignIn: true },
];

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on("console", (message) => {
  if (message.type() === "error") console.log("console error:", message.text().slice(0, 200));
});

async function signIn() {
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', "admin@wasalni.local");
  await page.fill('input[type="password"]', "Wasalni!2026");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(3500);
}

await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: "/tmp/dash_signin.png", fullPage: false });

await signIn();
await page.screenshot({ path: "/tmp/dash_dashboard.png", fullPage: false });

for (const route of ["/requests", "/routes", "/drivers"]) {
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `/tmp/dash_${route.slice(1)}.png`, fullPage: false });
}

const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 400));
console.log("last page text:", bodyText.replace(/\s+/g, " ").slice(0, 300));
await browser.close();
console.log("screenshots written");
