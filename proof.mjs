import { chromium } from 'playwright-core';
const base = 'https://wasalni-fleet-console.onrender.com';
const api = 'https://wasalni-api-65v8.onrender.com/api/v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
const page = await ctx.newPage();
page.setDefaultTimeout(20000);
const log = (...a) => console.log(...a);
await page.goto(base + '/', { waitUntil: 'load' });
await page.click('#signin-email'); await page.keyboard.type('admin@wasalni.local');
await page.click('#signin-password'); await page.keyboard.type('Wasalni!2026');
await page.click('.signin-submit');
await page.waitForTimeout(6000);
const token = await page.evaluate(() => sessionStorage.getItem('wasalni-admin-token'));
log('signed in, token len', token ? token.length : 0);
const call = async (path, init = {}) => {
  const r = await fetch(api + path, { ...init, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', ...(init.headers||{}) } });
  return { status: r.status, body: await r.text() };
};

// 1. station dialog was proven in the previous run: created through the UI, deleted through the API

// 2. export button downloads a real file
await page.goto(base + '/fleet', { waitUntil: 'load' }); await page.waitForTimeout(5000);
const dl = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
await page.locator('button:has-text("تصدير")').first().click();
const download = await dl;
log('export download:', download ? download.suggestedFilename() : 'none');

// 3. search box and status chips and pagination
await page.goto(base + '/fleet', { waitUntil: 'load' }); await page.waitForTimeout(5000);
const rowsBefore = await page.locator('.data-table tbody tr').count();
await page.fill('#fleet-table-search', 'كريم');
await page.waitForTimeout(1200);
const rowsFiltered = await page.locator('.data-table tbody tr').count();
await page.fill('#fleet-table-search', '');
await page.waitForTimeout(800);
await page.click('.tabs button:has-text("خارج الخدمة")');
await page.waitForTimeout(1000);
const rowsOffline = await page.locator('.data-table tbody tr').count();
log('rows all/filtered/offline:', rowsBefore, rowsFiltered, rowsOffline);
const pagerEnabled = await page.locator('.table-footer button[aria-label="الصفحة التالية"]').isDisabled();
log('next page disabled with 3 buses:', pagerEnabled);

// 4. row ... menu opens the details dialog
await page.click('.tabs button:has-text("جميع الحافلات")'); await page.waitForTimeout(800);
await page.locator('button[aria-label^="تفاصيل"]').first().click();
await page.waitForTimeout(1500);
log('details dialog open:', await page.locator('[role="dialog"]').count() > 0);
await page.keyboard.press('Escape'); await page.waitForTimeout(800);

// 5. add vehicle through the UI, read it back
await page.goto(base + '/', { waitUntil: 'load' }); await page.waitForTimeout(5000);
await page.click('button:has-text("إضافة حافلة جديدة")'); await page.waitForTimeout(1500);
await page.fill('input[name="model"]', 'اختبار اللوحة');
await page.fill('input[name="plate"]', 'ت س ت 9999');
await page.fill('input[name="seats"]', '10');
await page.click('button[type="submit"]');
await page.waitForTimeout(4000);
const vehicles = JSON.parse((await call('/admin/vehicles')).body).data.items;
const made = vehicles.find(v => v.plate_number === 'ت س ت 9999');
log('vehicle created through the UI:', made ? 'yes id=' + made.id.slice(0,8) : 'NO');
if (made) {
  const patch = await call('/admin/vehicles/' + made.id, { method: 'PATCH', body: JSON.stringify({ is_active: false }) });
  const del = await call('/admin/vehicles/' + made.id, { method: 'DELETE' });
  log('vehicle PATCH status', patch.status, '| DELETE status', del.status);
}

// 6. sign out really ends the session and survives a reload
await page.click('button[aria-label="قائمة الحساب"]'); await page.waitForTimeout(1200);
await page.click('button:has-text("تسجيل الخروج")');
await page.waitForTimeout(3000);
const afterLogout = await page.evaluate(() => ({ token: sessionStorage.getItem('wasalni-admin-token'), signIn: !!document.querySelector('#signin-email') }));
log('after sign out:', JSON.stringify(afterLogout));
const stale = await call('/admin/overview');
log('old token after sign out -> HTTP', stale.status);
await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(3000);
log('after reload sign-in form:', await page.locator('#signin-email').count() > 0, '| dashboard kpi:', await page.locator('.kpi-value').count());
await page.screenshot({ path: '/downloads/fleet-signed-out.png' });
await browser.close();
