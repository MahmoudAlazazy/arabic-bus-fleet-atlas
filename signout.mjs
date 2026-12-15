import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const api = 'https://wasalni-api-65v8.onrender.com/api/v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
page.setDefaultTimeout(20000);
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(2500);
if (await page.locator('#signin-email').count()) {
  await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
  await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
  await page.click('.signin-submit'); await page.waitForTimeout(6000);
}
const tok = await page.evaluate(() => localStorage.getItem('wasalni-admin-token'));
const before = await fetch(api + '/admin/overview', { headers: { authorization: 'Bearer ' + tok } });
console.log('signed in, overview with the console token:', before.status);
await page.click('button[aria-label="قائمة الحساب"]'); await page.waitForTimeout(1200);
await page.click('button:has-text("تسجيل الخروج")'); await page.waitForTimeout(4000);
const after = await fetch(api + '/admin/overview', { headers: { authorization: 'Bearer ' + tok } });
const body = await after.text();
console.log('same token after sign out:', after.status, body.slice(0, 120));
console.log('stored tokens after sign out:', await page.evaluate(() => ({ at: localStorage.getItem('wasalni-admin-token'), rt: localStorage.getItem('wasalni-admin-refresh') })));
await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(3000);
console.log('after reload sign-in form:', await page.locator('#signin-email').count());
await browser.close();
