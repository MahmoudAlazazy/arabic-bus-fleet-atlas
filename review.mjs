import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
page.setDefaultTimeout(20000);
const problems = [];
page.on('pageerror', e => problems.push('pageerror: ' + e.message.split('\n')[0]));
page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/__l5e/')) problems.push(r.status() + ' ' + r.url().slice(0, 90)); });
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(2500);
if (await page.locator('#signin-email').count()) {
  await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
  await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
  await page.click('.signin-submit'); await page.waitForTimeout(6000);
}
const routes = ['','/fleet','/drivers','/routes','/stops','/tracking','/users','/operations','/reports','/notifications','/support','/settings','/profile'];
for (const r of routes) {
  problems.length = 0;
  await page.goto(base + r, { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  const info = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent?.trim()?.slice(0,30) ?? null,
    kpis: document.querySelectorAll('.kpi-value').length,
    rows: document.querySelectorAll('.data-table tbody tr').length,
    cards: document.querySelectorAll('.panel').length,
    empty: document.querySelectorAll('.empty-state').length,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    banner: document.querySelector('.text-destructive')?.textContent?.trim()?.slice(0,60) ?? null,
  }));
  const name = r === '' ? 'dashboard' : r.slice(1);
  await page.screenshot({ path: `/downloads/rev-${name}.png`, fullPage: false });
  console.log(name.padEnd(13), JSON.stringify(info), problems.length ? 'PROBLEMS: ' + problems.join(' | ') : 'clean');
}
await browser.close();
