/* Rend les trois maquettes du lieu en images fixes (WebP 1 600 px) depuis la scène Three.js.
   Usage : node scripts/capturer-maquettes.mjs   (le serveur de développement doit tourner sur :4321) */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import sharp from 'sharp';
import { mkdirSync, renameSync, existsSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:4321';
const page_src = 'src/pages/_rendu-maquettes.astro', page_tmp = 'src/pages/rendu-maquettes.astro';
if (existsSync(page_src)) renameSync(page_src, page_tmp);
try {
  await new Promise((r) => setTimeout(r, 1500));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: 1 });
  page.on('console', (m) => console.log('[page]', m.text()));
  page.on('pageerror', (e) => console.log('[erreur]', e.message));
  await page.goto(`${BASE}/rendu-maquettes`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 180000 });
  mkdirSync('public/img', { recursive: true });
  for (const id of ['lieu-centre', 'lieu-parc', 'lieu-club']) {
    const data = await page.evaluate((id) => document.querySelector(`[data-maquette="${id}"] canvas`).toDataURL('image/png'), id);
    const buf = Buffer.from(data.split(',')[1], 'base64');
    await sharp(buf).resize(1600).webp({ quality: 84 }).toFile(`public/img/${id}-1600.webp`);
    await sharp(buf).resize(800).webp({ quality: 80 }).toFile(`public/img/${id}-800.webp`);
    await sharp(buf).png().toFile(`/tmp/claude-0/s/097504056744/scratchpad/${id}.png`).catch(() => {});
    console.log('rendu', id);
  }
  await browser.close();
} finally {
  if (existsSync(page_tmp)) renameSync(page_tmp, page_src);
}
