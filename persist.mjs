import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const dir = '/tmp/profile-fleet';
const launch = () => chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', headless: true, viewport: { width: 1440, height: 950 }, args: ['--no-sandbox','--disable-dev-shm-usage'] });
let ctx = await launch();
let page = ctx.pages()[0] ?? await ctx.newPage();
page.setDefaultTimeout(20000);
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(2500);
if (await page.locator('#signin-email').count()) {
  await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
  await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
  await page.click('.signin-submit');
  await page.waitForTimeout(6000);
}
console.log('signed in, kpis:', await page.locator('.kpi-value').count());
await ctx.close();               // browser fully closed
ctx = await launch();            // fresh browser, same profile on disk
page = ctx.pages()[0] ?? await ctx.newPage();
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(6000);
console.log('after reopening the browser -> sign-in form:', await page.locator('#signin-email').count(), '| kpis:', await page.locator('.kpi-value').count());
// sign out, then close and reopen again
if (await page.locator('.kpi-value').count()) {
  await page.click('button[aria-label="قائمة الحساب"]'); await page.waitForTimeout(1200);
  await page.click('button:has-text("تسجيل الخروج")'); await page.waitForTimeout(4000);
}
console.log('after sign out -> sign-in form:', await page.locator('#signin-email').count());
await ctx.close();
ctx = await launch();
page = ctx.pages()[0] ?? await ctx.newPage();
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(5000);
console.log('after sign out and reopening -> sign-in form:', await page.locator('#signin-email').count(), '| kpis:', await page.locator('.kpi-value').count());
await ctx.close();
