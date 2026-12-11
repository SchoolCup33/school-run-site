/* Tests de comportement : ligne du parcours, film sur mobile,
   réduction des animations, site sans WebGL. Usage : node scripts/tests.mjs [BASE] */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:4321';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ok = (nom, cond, detail = '') => console.log(`${cond ? 'OK ' : 'KO '} ${nom}${detail ? ' — ' + detail : ''}`);

{
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  // la ligne (sur une page fraîche, avant tout défilement)
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const dash = await page.evaluate(() => getComputedStyle(document.querySelector('.parcours .trace')).strokeDashoffset);
  ok('ligne : non tracée en haut de page', parseFloat(dash) > 100, dash);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  const dash2 = await page.evaluate(() => getComputedStyle(document.querySelector('.parcours .trace')).strokeDashoffset);
  ok('ligne : tracée en bas de page', parseFloat(dash2) < 50, dash2);
  // mode présentation
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press('p');
  await page.keyboard.press('Space');
  await page.waitForTimeout(900);
  ok('présentation : espace passe à la section suivante', (await page.evaluate(() => window.scrollY)) > 300);
  // maquette vivante
  await page.evaluate(() => document.querySelector('#bifurcations').scrollIntoView());
  await page.waitForTimeout(4000);
  ok('maquettes : scène vivante montée sur ordinateur', (await page.$$('.maquette.vivante')).length === 3, `${(await page.$$('.maquette.vivante')).length}/3`);
  await page.close();
}
{
  // réduire les animations : la ligne est déjà tracée
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const da = await page.evaluate(() => document.querySelector('.parcours .trace').style.strokeDasharray);
  ok('réduire les animations : ligne déjà tracée', da === 'none', da);
  ok('réduire les animations : pas de scène 3D', (await page.$$('.maquette.vivante')).length === 0);
  await ctx.close();
}
{
  // sans WebGL : l'image fixe reste
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (String(t).includes('webgl')) return null; return g.call(this, t, ...a); }; });
  const page = await ctx.newPage();
  const erreurs = []; page.on('pageerror', (e) => erreurs.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#bifurcations').scrollIntoView());
  await page.waitForTimeout(2000);
  ok('sans WebGL : images fixes, pas d’erreur', (await page.$$('.maquette.vivante')).length === 0 && erreurs.length === 0, erreurs.join(' | '));
  ok('sans WebGL : image visible', await page.evaluate(() => { const i = document.querySelector('[data-maquette] img'); return i.complete && i.naturalWidth > 0 && getComputedStyle(i).display !== 'none'; }));
  await ctx.close();
}
{
  // le film sur mobile
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.tap('[data-lire]');
  await page.waitForTimeout(1500);
  const etat = await page.evaluate(() => { const v = document.querySelector('[data-lecteur] video'); return { hidden: v.hidden, src: v.currentSrc || v.src, muted: v.muted, controls: v.controls, paused: v.paused, readyState: v.readyState }; });
  ok('film mobile : lecteur affiché, source chargée, son actif, contrôles', !etat.hidden && etat.src.includes('teaser') && !etat.muted && etat.controls, JSON.stringify(etat));
  ok('mobile : pas de débordement horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), await page.evaluate(() => document.documentElement.scrollWidth + ' vs ' + window.innerWidth));
  await ctx.close();
}
await browser.close();
