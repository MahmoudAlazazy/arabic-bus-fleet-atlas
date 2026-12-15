import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message.split('\n')[0]));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
page.setDefaultTimeout(20000);
await page.goto(base + '/', { waitUntil: 'load' });
await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
await page.click('.signin-submit');
await page.waitForTimeout(6000);
const routes = ['/fleet','/drivers','/routes','/stops','/tracking','/users','/students','/staff','/operations','/reports','/notifications','/support','/settings','/profile'];
for (const r of routes) {
  errors.length = 0;
  await page.goto(base + r, { waitUntil: 'load' });
  await page.waitForTimeout(4500);
  const info = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent?.trim()?.slice(0, 40) ?? null,
    crashed: document.body.innerText.includes("This page didn't load"),
    empty: document.querySelectorAll('.empty-state').length,
    rows: document.querySelectorAll('.data-table tbody tr').length,
    cards: document.querySelectorAll('.panel').length,
    banner: document.querySelector('.text-destructive')?.textContent?.trim()?.slice(0, 80) ?? null,
  }));
  console.log(r.padEnd(14), JSON.stringify(info), errors.length ? 'ERRORS: ' + errors.join(' | ') : '');
}
await page.goto(base + '/users', { waitUntil: 'load' }); await page.waitForTimeout(4000);
await page.screenshot({ path: '/downloads/fleet-users.png' });
await page.goto(base + '/operations', { waitUntil: 'load' }); await page.waitForTimeout(4000);
await page.screenshot({ path: '/downloads/fleet-operations.png' });
await page.goto(base + '/reports', { waitUntil: 'load' }); await page.waitForTimeout(5000);
await page.screenshot({ path: '/downloads/fleet-reports.png' });
await browser.close();
