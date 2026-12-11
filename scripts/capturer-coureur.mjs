/* Rend le grand coureur de la section « Le projet » en WebP transparent depuis la scène Three.js.
   Usage : node scripts/capturer-coureur.mjs   (le serveur de développement doit tourner sur :4321) */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import sharp from 'sharp';
import { renameSync, existsSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:4321';
const src = 'src/pages/_rendu-coureur.astro', tmp = 'src/pages/rendu-coureur.astro';
if (existsSync(src)) renameSync(src, tmp);
try {
  await new Promise((r) => setTimeout(r, 1500));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
  page.on('pageerror', (e) => console.log('[erreur]', e.message));
  await page.goto(`${BASE}/rendu-coureur`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 120000 });
  const data = await page.evaluate(() => document.querySelector('[data-coureur]').toDataURL('image/png'));
  const buf = Buffer.from(data.split(',')[1], 'base64');
  const trimmed = await sharp(buf).trim({ threshold: 2 }).png().toBuffer();
  await sharp(trimmed).resize({ height: 1200 }).webp({ quality: 88, alphaQuality: 90 }).toFile('public/img/coureur.webp');
  await sharp(trimmed).resize({ height: 600 }).webp({ quality: 84, alphaQuality: 90 }).toFile('public/img/coureur-600.webp');
  await sharp(trimmed).png().toFile(process.env.APERCU || '/tmp/claude-0/s/097504056744/scratchpad/coureur.png');
  console.log('rendu coureur');
  await browser.close();
} finally {
  if (existsSync(tmp)) renameSync(tmp, src);
}
