import { chromium } from "playwright-core";
const URL = "http://localhost:5199/arabic-bus-fleet-atlas/";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: "load", timeout: 25000 });
await page.waitForTimeout(2500);
await page.click("#signin-email"); await page.keyboard.type("admin@wasalni.local", { delay: 10 });
await page.click("#signin-password"); await page.keyboard.type("Wasalni!2026", { delay: 10 });
await page.click(".signin-submit");
await page.waitForTimeout(9000);
const photos = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll("img.bus-photo")];
  return { count: imgs.length, src: imgs[0]?.getAttribute("src"), loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length };
});
await page.screenshot({ path: "/tmp/console-map.png" });
console.log(JSON.stringify(photos));
await browser.close();
