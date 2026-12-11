/* Capture chaque section du site en 1440 × 900, 1280 × 720 et 390 × 844.
   Usage : node scripts/captures.mjs [BASE]  (serveur sur :4321 par défaut) */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';
const BASE = process.argv[2] || process.env.BASE || 'http://127.0.0.1:4321';
const OUT = process.env.OUT || 'captures';
mkdirSync(OUT, { recursive: true });
const tailles = (process.env.TAILLES || '1440x900,1280x720,390x844').split(',').map((t) => t.split('x').map(Number));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [w, h] of tailles) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  const requetes = new Set();
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin) requetes.add(u.origin); });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  // on défile toute la page pour tracer la ligne et charger les images
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h * 0.6) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${w}-00-page.png`, fullPage: true });
  const sections = await page.$$('main section.section');
  let i = 1;
  for (const s of sections) {
    const id = (await s.getAttribute('id')) || (await s.getAttribute('class')).split(' ')[1];
    await s.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await s.screenshot({ path: `${OUT}/${w}-${String(i).padStart(2, '0')}-${id}.png` });
    i++;
  }
  // l'écran tel qu'il s'affiche à l'ouverture
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${w}-ecran-1.png` });
  console.log(w, 'erreurs:', erreurs.length ? erreurs : 'aucune', '| domaines externes:', [...requetes].length ? [...requetes] : 'aucun');
  await ctx.close();
}
await browser.close();
