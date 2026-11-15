import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs';
const OUT = process.argv[2];
const file = 'file://' + new URL('../dist/JothidaMalar.html', import.meta.url).pathname;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(file);
await page.screenshot({ path: `${OUT}/01-setup.png` });
await page.click('#go');
await page.click('a[href="#/form"]');
await page.fill('#name', 'முருகன்');
await page.selectOption('#d', '15'); await page.selectOption('#m', '6'); await page.fill('#y', '1985');
await page.fill('#place', 'மது');
await page.waitForSelector('#sugg li');
await page.screenshot({ path: `${OUT}/02-form.png` });
await page.click('#sugg li');
await page.selectOption('#hh', '10'); await page.selectOption('#mm', '30');
await page.click('button[type=submit]');
await page.waitForSelector('#tab .card');
await page.screenshot({ path: `${OUT}/03-summary.png`, fullPage: false });
for (const tab of ['charts', 'dasa', 'pred', 'yogas', 'now', 'life', 'remedy']) {
  await page.click(`[data-tab="${tab}"]`);
  await page.waitForSelector('#tab .card, #tab .year');
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/04-${tab}.png` });
}
// English predictions toggle on life tab
await page.click('[data-tab="life"]'); await page.waitForSelector('#tab .year');
await page.click('.person .seg button[data-v="0"]');
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/05-life-en.png` });
// PDF download
const t0 = Date.now();
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 180000 }), page.click('[data-dl="pdf"]')]);
const pdfPath = `${OUT}/report.pdf`; await dl.saveAs(pdfPath);
console.log('pdf seconds', ((Date.now() - t0) / 1000).toFixed(1), 'size KB', (fs.statSync(pdfPath).size / 1024).toFixed(0));
const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="html"]')]);
await dl2.saveAs(`${OUT}/report.html`);
// second profile (female, time unknown) and porutham
await page.goto(file + '#/form');
await page.fill('#name', 'Lakshmi'); await page.click('.seg[data-name="g"] button[data-v="F"]');
await page.selectOption('#d', '3'); await page.selectOption('#m', '2'); await page.fill('#y', '1990');
await page.fill('#place', 'coimb'); await page.waitForSelector('#sugg li'); await page.click('#sugg li');
await page.uncheck('#tk');
await page.click('button[type=submit]');
await page.waitForSelector('#tab .card');
await page.screenshot({ path: `${OUT}/06-unknown-time.png` });
await page.goto(file + '#/porutham');
await page.click('#calc');
await page.waitForSelector('#pres .score');
await page.screenshot({ path: `${OUT}/07-porutham.png`, fullPage: true });
await page.goto(file + '#/home');
await page.screenshot({ path: `${OUT}/08-home.png` });
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
