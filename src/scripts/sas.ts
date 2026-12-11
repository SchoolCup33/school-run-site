/* Deux vues du même sas de départ, à 1 500 puis à 5 000 coureurs. Dessinées sur canvas. */
const LYCEES = ['#17A865', '#E5383B', '#FF7A1A', '#12B5C6', '#2F5BEA', '#8E5BEF', '#F0569D', '#1F2A5C'];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function dessinerSas(canvas: HTMLCanvasElement) {
  const n = Number(canvas.dataset.sas || 1500);
  const r = rng(Number(canvas.dataset.seed || 1));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 800, H = 440;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(dpr, dpr);

  // le sol
  g.fillStyle = '#D9DDE1'; g.fillRect(0, 0, W, H);
  // trottoirs et route : une avenue vue du dessus, le départ en haut
  const x0 = 150, x1 = 650;
  g.fillStyle = '#C3C9CF'; g.fillRect(x0 - 40, 0, x1 - x0 + 80, H);
  g.fillStyle = '#2B2F36'; g.fillRect(x0, 0, x1 - x0, H);
  // immeubles blancs de part et d'autre
  g.fillStyle = '#F6F6F3';
  for (let y = -10; y < H; y += 54) { g.fillRect(14, y, 80 + (y % 3) * 6, 44); g.fillRect(W - 110 + (y % 2) * 8, y, 92, 44); }
  // arbres d'automne
  const AUT = ['#C8562B', '#D9822B', '#A63D2F', '#D9A441', '#8A9A4B'];
  for (let y = 20; y < H; y += 46) {
    for (const x of [x0 - 22, x1 + 22]) { g.fillStyle = AUT[Math.floor(r() * AUT.length)]; g.beginPath(); g.arc(x, y, 12 + r() * 5, 0, 7); g.fill(); }
  }
  // barrières
  g.fillStyle = '#F4F5F2';
  for (let y = 0; y < H; y += 14) { g.fillRect(x0 - 5, y, 3, 10); g.fillRect(x1 + 2, y, 3, 10); }
  // l'arche de départ et la ligne
  g.fillStyle = '#FFD21F'; g.fillRect(x0 - 10, 36, x1 - x0 + 20, 14);
  g.fillStyle = '#15181D'; g.font = '900 18px "Big Shoulders Display", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('DÉPART', (x0 + x1) / 2, 43);
  g.fillStyle = '#F4F5F2'; g.fillRect(x0, 52, x1 - x0, 3);
  // marquage
  g.fillStyle = '#F4F5F2';
  for (let y = 60; y < H; y += 26) g.fillRect((x0 + x1) / 2 - 1.5, y, 3, 12);

  // le peloton : les coureurs remplissent le sas depuis la ligne
  const dens = 9; // espacement en px à 5 000 coureurs
  const parRang = Math.floor((x1 - x0 - 20) / dens);
  for (let i = 0; i < n; i++) {
    const rang = Math.floor(i / parRang), c = i % parRang;
    const y = 66 + rang * dens * 0.95 + (r() - 0.5) * 3;
    if (y > H + 4) break;
    const x = x0 + 10 + (c + 0.5) * dens + (r() - 0.5) * 3;
    g.fillStyle = LYCEES[Math.floor(r() * LYCEES.length)];
    g.beginPath(); g.arc(x, y, 2.9, 0, 7); g.fill();
    g.fillStyle = '#F2D3B8'; g.beginPath(); g.arc(x, y - 1.5, 1.3, 0, 7); g.fill();
  }

  // l'étiquette du nombre
  const label = n.toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' coureurs';
  g.font = '900 22px "Big Shoulders Display", "Arial Narrow", sans-serif'; g.textAlign = 'left';
  const w = g.measureText(label).width + 24;
  g.fillStyle = '#FFD21F'; g.fillRect(16, H - 56, w, 40);
  g.strokeStyle = '#15181D'; g.lineWidth = 2; g.strokeRect(16, H - 56, w, 40);
  g.fillStyle = '#15181D'; g.fillText(label, 28, H - 36);
}
