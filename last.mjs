import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
page.setDefaultTimeout(20000);
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(2500);
if (await page.locator('#signin-email').count()) {
  await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
  await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
  await page.click('.signin-submit'); await page.waitForTimeout(6000);
}
await page.goto(base + '/notifications', { waitUntil: 'load' }); await page.waitForTimeout(5000);
const text = await page.locator('.activity-list').innerText();
console.log('raw statuses visible:', /declined|cancelled|pending|expired/.test(text) ? 'YES' : 'no');
console.log('activity sample:', text.split('\n').slice(0, 6).join(' | '));
await page.screenshot({ path: '/downloads/rev-notifications-final.png' });
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(5000);
await page.screenshot({ path: '/downloads/rev-dashboard-final.png' });
await browser.close();
