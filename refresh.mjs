import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const dir = '/tmp/profile-fleet2';
const launch = () => chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', headless: true, viewport: { width: 1440, height: 950 }, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await launch();
const page = ctx.pages()[0] ?? await ctx.newPage();
page.setDefaultTimeout(20000);
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(2500);
if (await page.locator('#signin-email').count()) {
  await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
  await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
  await page.click('.signin-submit'); await page.waitForTimeout(6000);
}
// force the access token to look expired, keep the refresh token
await page.evaluate(() => localStorage.setItem('wasalni-admin-expiry', '1'));
const before = await page.evaluate(() => ({ at: localStorage.getItem('wasalni-admin-token')?.slice(-6), rt: !!localStorage.getItem('wasalni-admin-refresh') }));
await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(7000);
const after = await page.evaluate(() => ({ at: localStorage.getItem('wasalni-admin-token')?.slice(-6), exp: localStorage.getItem('wasalni-admin-expiry') }));
console.log('before reload:', JSON.stringify(before));
console.log('after reload:', JSON.stringify(after), '| kpis:', await page.locator('.kpi-value').count(), '| sign-in form:', await page.locator('#signin-email').count());
await ctx.close();
