/* Les trois maquettes du lieu, dans le langage exact de la maquette School Run :
   ville blanche, asphalte, arbres d'automne à facettes, arche jaune, ruban jaune du parcours,
   petits coureurs aux couleurs de leur lycée, barrières, confettis.
   Même caméra, même lumière, même cadrage pour les trois : trois maquettes posées côte à côte. */
import * as THREE from 'three';

export const LYCEES = ['#17A865', '#E5383B', '#FF7A1A', '#12B5C6', '#2F5BEA', '#8E5BEF', '#F0569D', '#1F2A5C'];
const AUTOMNE = ['#C8562B', '#D9822B', '#A63D2F', '#D9A441', '#8A9A4B'];
const SKINS = ['#F2D3B8', '#E8BE9A', '#D2A074', '#B07A4F', '#8A5A3A', '#5E3E2A'];
const FONT = (wt: number, px: number) => `${wt} ${px}px "Big Shoulders Display", "Arial Narrow", sans-serif`;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const M = (c: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface Pt { x: number; z: number; tx: number; tz: number }

/* Un parcours : une courbe échantillonnée au mètre. */
class Parcours {
  L: number; PX: Float32Array; PZ: Float32Array; TX: Float32Array; TZ: Float32Array; closed: boolean;
  constructor(points: [number, number][], closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, 'centripetal');
    curve.arcLengthDivisions = 2000;
    this.closed = closed;
    this.L = Math.floor(curve.getLength());
    const n = this.L + 1;
    this.PX = new Float32Array(n); this.PZ = new Float32Array(n); this.TX = new Float32Array(n); this.TZ = new Float32Array(n);
    const p = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i <= this.L; i++) {
      curve.getPointAt(i / this.L, p); curve.getTangentAt(i / this.L, t);
      this.PX[i] = p.x; this.PZ[i] = p.z; this.TX[i] = t.x; this.TZ[i] = t.z;
    }
  }
  at(s: number, o: Pt): Pt {
    const L = this.L;
    if (this.closed) s = ((s % L) + L) % L;
    if (s <= 0) { o.tx = this.TX[0]; o.tz = this.TZ[0]; o.x = this.PX[0] + o.tx * s; o.z = this.PZ[0] + o.tz * s; return o; }
    if (s >= L) { const d = s - L; o.tx = this.TX[L]; o.tz = this.TZ[L]; o.x = this.PX[L] + o.tx * d; o.z = this.PZ[L] + o.tz * d; return o; }
    const i = s | 0, f = s - i;
    o.x = this.PX[i] + (this.PX[i + 1] - this.PX[i]) * f; o.z = this.PZ[i] + (this.PZ[i + 1] - this.PZ[i]) * f;
    o.tx = this.TX[i] + (this.TX[i + 1] - this.TX[i]) * f; o.tz = this.TZ[i] + (this.TZ[i + 1] - this.TZ[i]) * f;
    return o;
  }
  dist(x: number, z: number, step = 4): number {
    let m = 1e9;
    for (let i = 0; i <= this.L; i += step) { const d = Math.hypot(x - this.PX[i], z - this.PZ[i]); if (d < m) m = d; }
    return m;
  }
  ribbon(s0: number, s1: number, half: number | ((s: number) => number), y: number): THREE.BufferGeometry {
    const pos: number[] = [], idx: number[] = [];
    const o = {} as Pt; let n = 0;
    for (let s = s0; s <= s1; s += 1) {
      this.at(s, o);
      const w = typeof half === 'function' ? half(s) : half, nx = -o.tz, nz = o.tx;
      pos.push(o.x - nx * w, y, o.z - nz * w, o.x + nx * w, y, o.z + nz * w);
      if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      n++;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
}

/* ------------------------------------------------------------------ */
/* La scène commune : lumière, sol, caméra                               */
/* ------------------------------------------------------------------ */
interface Monde {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; sun: THREE.DirectionalLight; R: () => number;
  dummy: THREE.Object3D; cible: THREE.Vector3; distance: number; anim: ((t: number, dt: number) => void)[];
}

function monde(seed: number, distance: number): Monde {
  const SKY = new THREE.Color('#E6EAEE');
  const scene = new THREE.Scene();
  scene.background = SKY;
  scene.fog = new THREE.Fog(SKY, distance * 1.6, distance * 4.2);
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 1, 4000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8be, 1.55));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.6);
  sun.position.set(-0.34 * 400, 0.8 * 400, 0.5 * 400);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5;
  const h = distance * 1.1, sc = sun.shadow.camera;
  sc.left = -h; sc.right = h; sc.top = h; sc.bottom = -h; sc.near = 10; sc.far = 1500;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), M('#D9DDE1'));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  return { scene, camera, sun, R: rng(seed), dummy: new THREE.Object3D(), cible: new THREE.Vector3(), distance, anim: [] };
}

function instanced<T>(w: Monde, geo: THREE.BufferGeometry, mat: THREE.Material, items: T[], fn: (it: T, d: THREE.Object3D, c: THREE.Color) => void, cast = true, receive = true) {
  const m = new THREE.InstancedMesh(geo, mat, items.length), col = new THREE.Color();
  items.forEach((it, i) => {
    w.dummy.position.set(0, 0, 0); w.dummy.rotation.set(0, 0, 0); w.dummy.scale.set(1, 1, 1);
    col.set('#ffffff');
    fn(it, w.dummy, col); w.dummy.updateMatrix(); m.setMatrixAt(i, w.dummy.matrix); m.setColorAt(i, col);
  });
  m.castShadow = cast; m.receiveShadow = receive; w.scene.add(m);
  return m;
}

const unit = new THREE.BoxGeometry(1, 1, 1);

/* Immeubles blancs, toits zinc */
function immeubles(w: Monde, list: { x: number; z: number; w: number; d: number; h: number; ry: number }[]) {
  instanced(w, unit, new THREE.MeshLambertMaterial(), list, (b, d, c) => { d.position.set(b.x, b.h / 2, b.z); d.rotation.y = b.ry; d.scale.set(b.w, b.h, b.d); c.set('#F6F6F3').lerp(new THREE.Color('#E4E7EA'), w.R()); });
  instanced(w, unit, new THREE.MeshLambertMaterial(), list, (b, d, c) => { d.position.set(b.x, b.h + 0.9, b.z); d.rotation.y = b.ry; d.scale.set(b.w * 0.88, 1.8, b.d * 0.88); c.set('#AEB6C0').lerp(new THREE.Color('#C3C9D1'), w.R()); });
}

/* Arbres d'automne */
function arbres(w: Monde, list: { x: number; z: number; k: number }[]) {
  instanced(w, new THREE.CylinderGeometry(0.16, 0.24, 3.2, 6), M('#5A534D'), list, (t, d) => { d.position.set(t.x, 1.6 * t.k, t.z); d.scale.setScalar(t.k); }, true, false);
  instanced(w, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), list, (t, d, c) => {
    const r = 2.3 * t.k * (0.9 + w.R() * 0.3);
    d.position.set(t.x, 3.1 * t.k + r * 0.55, t.z); d.scale.set(r, r * (0.85 + w.R() * 0.3), r); d.rotation.y = w.R() * 6.28;
    c.set(AUTOMNE[(w.R() * AUTOMNE.length) | 0]);
  }, true, false);
}

/* Texte peint sur une texture */
function texture(wpx: number, hpx: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas'); c.width = wpx; c.height = hpx;
  draw(c.getContext('2d')!, wpx, hpx);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function slot(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, px: number) {
  g.strokeStyle = '#111'; g.lineWidth = Math.max(3, h * 0.035); g.setLineDash([h * 0.1, h * 0.07]); g.strokeRect(x, y, w, h); g.setLineDash([]);
  g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(700, px);
  g.fillText('PARTENAIRE', x + w / 2, y + h / 2 + px * 0.06);
}

/* L'arche School Run : portique droit, nom au centre, emplacements partenaires en pointillés */
function arche(w: Monde, p: Parcours, s: number, half: number, label: string) {
  const o = {} as Pt; p.at(s, o);
  const g = new THREE.Group(), W = 2 * half + 1.7;
  const pillarMat = new THREE.MeshBasicMaterial({ map: texture(256, 1296, (c, cw) => { c.fillStyle = '#F4F5F2'; c.fillRect(0, 0, cw, 1296); for (let i = 0; i < 6; i++) slot(c, 24, 58 + i * 202, cw - 48, 150, 40); }) });
  for (const sx of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.7, 8.6, 1.1), M('#F4F5F2')); pil.position.set(sx * half, 4.3, 0); pil.castShadow = true; g.add(pil);
    for (const dz of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 8.6), pillarMat); f.position.set(sx * half, 4.3, dz * 0.56); if (dz < 0) f.rotation.y = Math.PI; g.add(f); }
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 2.7, 1.2), M('#FFD21F')); beam.position.set(0, 9.95, 0); beam.castShadow = true; g.add(beam);
  const face = new THREE.MeshBasicMaterial({ map: texture(2048, Math.round(2048 * 2.7 / W), (c, cw, ch) => {
    c.fillStyle = '#FFD21F'; c.fillRect(0, 0, cw, ch);
    const pw = cw * 0.3; c.fillStyle = '#15181D'; c.beginPath(); c.roundRect((cw - pw) / 2, ch * 0.06, pw, ch * 0.88, ch * 0.1); c.fill();
    c.fillStyle = '#FFD21F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(900, ch * 0.42);
    c.fillText('SCHOOL', cw / 2, ch * 0.31); c.fillStyle = '#F4F5F2'; c.fillText('RUN', cw / 2, ch * 0.7);
    const sw = cw * 0.17, sh = ch * 0.56;
    slot(c, cw * 0.035, (ch - sh) / 2, sw, sh, ch * 0.26); slot(c, cw - cw * 0.035 - sw, (ch - sh) / 2, sw, sh, ch * 0.26);
  }) });
  for (const dz of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.7), face); f.position.set(0, 9.95, dz * 0.61); if (dz < 0) f.rotation.y = Math.PI; g.add(f); }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.6, 0.6), M('#1F2329')); plate.position.set(0, 12.1, 0); plate.castShadow = true; g.add(plate);
  const lab = new THREE.MeshBasicMaterial({ map: texture(768, 220, (c, cw, ch) => { c.fillStyle = '#1F2329'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#FFD21F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(900, 160); c.fillText(label, cw / 2, ch / 2 + 8); }) });
  for (const dz of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.4), lab); f.position.set(0, 12.1, dz * 0.31); if (dz < 0) f.rotation.y = Math.PI; g.add(f); }
  g.position.set(o.x, 0, o.z); g.rotation.y = Math.atan2(o.tx, o.tz); w.scene.add(g);
}

/* Barrières le long d'un tronçon */
function barrieres(w: Monde, p: Parcours, a: number, b: number, half: number) {
  const items: [number, number][] = [];
  for (let s = a; s < b; s += 2.5) for (const side of [-1, 1]) items.push([s, side]);
  const o = {} as Pt;
  instanced(w, new THREE.BoxGeometry(0.07, 1.05, 2.3), M('#ffffff'), items, ([s, side], d, c) => {
    p.at(s, o); const off = half + 0.4;
    d.position.set(o.x - o.tz * side * off, 0.6, o.z + o.tx * side * off); d.rotation.y = Math.atan2(o.tx, o.tz); c.set('#DADEE2');
  });
}

/* Les coureurs : corps aux couleurs du lycée, tête, jambes. Ils avancent le long du parcours. */
function coureurs(w: Monde, p: Parcours, n: number, s0: number, s1: number, half: number, opts: { boucle?: boolean; vitesse?: number } = {}) {
  const corps = new THREE.CylinderGeometry(0.24, 0.2, 0.62, 7); corps.translate(0, 1.02, 0);
  const tete = new THREE.IcosahedronGeometry(0.16, 1); tete.translate(0, 1.5, 0);
  const jambes = new THREE.CylinderGeometry(0.14, 0.1, 0.72, 6); jambes.translate(0, 0.36, 0);
  const R = w.R;
  const S = new Float32Array(n), LAT = new Float32Array(n), V = new Float32Array(n), PH = new Float32Array(n), H = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    S[i] = s0 + R() * (s1 - s0); LAT[i] = (R() * 2 - 1) * 0.92; V[i] = (2.8 + 3 * Math.pow(R(), 1.4)) * (opts.vitesse ?? 1); PH[i] = R() * 6.28; H[i] = 0.9 + R() * 0.18;
  }
  const idx = Array.from({ length: n }, (_, i) => i);
  const mC = instanced(w, corps, new THREE.MeshLambertMaterial(), idx, (_i, _d, c) => c.set(LYCEES[(R() * LYCEES.length) | 0]), true, false);
  const mT = instanced(w, tete, new THREE.MeshLambertMaterial(), idx, (_i, _d, c) => c.set(SKINS[(R() * SKINS.length) | 0]), false, false);
  const mJ = instanced(w, jambes, new THREE.MeshLambertMaterial(), idx, (_i, _d, c) => c.set(R() < 0.5 ? '#1B1E24' : '#F2D3B8'), false, false);
  mC.frustumCulled = mT.frustumCulled = mJ.frustumCulled = false;
  const o = {} as Pt, d = w.dummy;
  const span = s1 - s0;
  function place(t: number) {
    for (let i = 0; i < n; i++) {
      let s = S[i] + V[i] * t;
      if (!opts.boucle) s = s0 + ((s - s0) % span + span) % span;
      p.at(s, o);
      const lx = LAT[i] * (half - 0.7) + Math.sin(PH[i] + t * 0.6) * 0.2;
      const y = Math.abs(Math.sin(PH[i] + t * (8 + V[i] * 0.5))) * 0.07;
      d.position.set(o.x - o.tz * lx, y, o.z + o.tx * lx); d.rotation.set(0, Math.atan2(o.tx, o.tz), 0); d.scale.setScalar(H[i]); d.updateMatrix();
      mC.setMatrixAt(i, d.matrix); mT.setMatrixAt(i, d.matrix); mJ.setMatrixAt(i, d.matrix);
    }
    mC.instanceMatrix.needsUpdate = mT.instanceMatrix.needsUpdate = mJ.instanceMatrix.needsUpdate = true;
  }
  place(0);
  w.anim.push((t) => place(t));
}

/* Supporters debout, avec des banderoles aux couleurs de leur lycée */
function supporters(w: Monde, p: Parcours, s: number, half: number, count: number, banderoles = true) {
  const o = {} as Pt; p.at(s, o);
  const items: [number, number, number][] = [];
  const R = w.R;
  for (let i = 0; i < count; i++) { const side = R() < 0.5 ? -1 : 1; items.push([s + (R() - 0.5) * 22, side, half + 1 + R() * 3.5]); }
  const corps = new THREE.CylinderGeometry(0.24, 0.2, 0.62, 7); corps.translate(0, 1.02, 0);
  const tete = new THREE.IcosahedronGeometry(0.16, 1); tete.translate(0, 1.5, 0);
  const jambes = new THREE.CylinderGeometry(0.14, 0.1, 0.72, 6); jambes.translate(0, 0.36, 0);
  const pose = (it: [number, number, number], d: THREE.Object3D) => { const [ss, side, off] = it; p.at(ss, o); d.position.set(o.x - o.tz * side * off, 0, o.z + o.tx * side * off); d.rotation.y = Math.atan2(o.tx, o.tz) + side * Math.PI / 2; };
  instanced(w, corps, new THREE.MeshLambertMaterial(), items, (it, d, c) => { pose(it, d); c.set(LYCEES[(R() * LYCEES.length) | 0]); }, true, false);
  instanced(w, tete, new THREE.MeshLambertMaterial(), items, (it, d, c) => { pose(it, d); c.set(SKINS[(R() * SKINS.length) | 0]); }, false, false);
  instanced(w, jambes, new THREE.MeshLambertMaterial(), items, (it, d, c) => { pose(it, d); c.set('#1B1E24'); }, false, false);
  if (!banderoles) return;
  const bans: [number, number, number][] = [];
  for (let i = 0; i < 5; i++) bans.push([s + (i - 2) * 6.5, i % 2 ? -1 : 1, i]);
  instanced(w, new THREE.BoxGeometry(5.2, 1.1, 0.08), new THREE.MeshLambertMaterial(), bans, ([ss, side, k], d, c) => { p.at(ss, o); d.position.set(o.x - o.tz * side * (half + 1.6), 2.1, o.z + o.tx * side * (half + 1.6)); d.rotation.y = Math.atan2(o.tx, o.tz) + Math.PI / 2; c.set(LYCEES[k % LYCEES.length]); }, true, false);
  instanced(w, new THREE.BoxGeometry(0.12, 3, 0.12), M('#1F2329'), bans.flatMap(([ss, side]) => [[ss - 2.5, side], [ss + 2.5, side]] as [number, number][]), ([ss, side], d) => { p.at(ss, o); d.position.set(o.x - o.tz * side * (half + 1.6), 1.5, o.z + o.tx * side * (half + 1.6)); }, true, false);
}

/* Confettis en suspension près d'un point */
function confettis(w: Monde, x: number, z: number, count: number) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), count);
  const R = w.R, d: number[][] = [], col = new THREE.Color();
  for (let i = 0; i < count; i++) { d.push([R() * 2 - 1, R(), R() * 2 - 1, 0.6 + R() * 0.9, R() * 6.28, 0.5 + R() * 2]); im.setColorAt(i, col.set(LYCEES.concat(['#FFD21F', '#FFD21F'])[(R() * 10) | 0])); }
  im.frustumCulled = false; w.scene.add(im);
  w.anim.push((t) => {
    d.forEach((q, i) => {
      const yy = ((q[1] - t * q[3] * 0.12) % 1 + 1) % 1;
      w.dummy.position.set(x + q[0] * 12 + Math.sin(t * 0.7 + q[4]) * 1.2, yy * 12 + 0.2, z + q[2] * 9 + Math.cos(t * 0.5 + q[4]) * 1.2);
      w.dummy.rotation.set(t * q[5] + q[4], t * q[5] * 0.7, q[4]); w.dummy.scale.set(1, 1, 1); w.dummy.updateMatrix();
      im.setMatrixAt(i, w.dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
}

/* ------------------------------------------------------------------ */
/* 1. Centre-ville : une avenue entre des immeubles blancs               */
/* ------------------------------------------------------------------ */
function centreVille(): Monde {
  const w = monde(7, 105);
  const p = new Parcours([[-6, -260], [-2, -120], [0, 0], [6, 120], [18, 240]]);
  const HW = 13;
  const pave = new THREE.Mesh(p.ribbon(0, p.L, HW + 5, 0.06), M('#C3C9CF')); pave.receiveShadow = true; w.scene.add(pave);
  const road = new THREE.Mesh(p.ribbon(0, p.L, HW, 0.12), M('#2B2F36')); road.receiveShadow = true; w.scene.add(road);
  w.scene.add(new THREE.Mesh(p.ribbon(0, p.L, 0.9, 0.2), new THREE.MeshBasicMaterial({ color: '#FFD21F' })));
  const o = {} as Pt;
  // pointillés au sol
  const dashes: number[] = []; for (let s = 30; s < p.L - 10; s += 9) dashes.push(s);
  instanced(w, new THREE.BoxGeometry(0.22, 0.02, 3), new THREE.MeshBasicMaterial({ color: '#F4F5F2' }), dashes, (s, d) => { p.at(s, o); d.position.set(o.x, 0.15, o.z); d.rotation.y = Math.atan2(o.tx, o.tz); }, false, false);
  // immeubles le long de l'avenue puis en grille
  const builds: { x: number; z: number; w: number; d: number; h: number; ry: number }[] = [];
  for (const side of [-1, 1]) {
    let s = 0;
    while (s < p.L) {
      const bw = 10 + w.R() * 12, bd = 10 + w.R() * 6, bh = 9 + w.R() * 9, sc = s + bw / 2;
      p.at(sc, o);
      const off = HW + 5.3 + bd / 2 + w.R() * 1.2;
      builds.push({ x: o.x - o.tz * side * off, z: o.z + o.tx * side * off, w: bw, d: bd, h: bh, ry: Math.atan2(o.tx, o.tz) });
      s += bw + (w.R() < 0.14 ? 8 + w.R() * 4 : 0.5);
    }
  }
  for (let gx = -340; gx <= 340; gx += 30) for (let gz = -380; gz <= 380; gz += 30) {
    const x = gx + (w.R() - 0.5) * 8, z = gz + (w.R() - 0.5) * 8;
    if (w.R() < 0.16 || p.dist(x, z) < 38) continue;
    builds.push({ x, z, w: 15 + w.R() * 9, h: 7 + w.R() * 13 + (w.R() < 0.05 ? 16 : 0), d: 15 + w.R() * 9, ry: (w.R() < 0.5 ? 0 : Math.PI / 2) + (w.R() - 0.5) * 0.12 });
  }
  immeubles(w, builds);
  const trees: { x: number; z: number; k: number }[] = [];
  for (const side of [-1, 1]) for (let s = 6; s < p.L - 6; s += 9) { p.at(s, o); const off = HW + 2.7; if (Math.abs(s - 250) < 8) continue; trees.push({ x: o.x - o.tz * side * off, z: o.z + o.tx * side * off, k: 0.85 + w.R() * 0.45 }); }
  arbres(w, trees);
  const S0 = 250;
  arche(w, p, S0, HW + 1.5, 'DÉPART');
  barrieres(w, p, S0 - 130, S0 + 60, HW);
  // le peloton remplit l'avenue derrière la ligne et s'élance devant
  coureurs(w, p, 2400, S0 - 130, S0 + 170, HW, { vitesse: 0.5 });
  supporters(w, p, S0 + 30, HW, 70, false);
  confettis(w, p.at(S0, o).x, o.z, 160);
  p.at(S0 + 22, o); w.cible.set(o.x, 0, o.z);
  return w;
}

/* ------------------------------------------------------------------ */
/* 2. Grand parc : pelouses, allées, arbres, un plan d'eau, deux boucles */
/* ------------------------------------------------------------------ */
function grandParc(): Monde {
  const w = monde(11, 215);
  // pelouse du parc
  const parc = new THREE.Mesh(new THREE.CircleGeometry(150, 48), M('#B4C28C')); parc.rotation.x = -Math.PI / 2; parc.position.y = 0.04; parc.receiveShadow = true; parc.scale.set(1.25, 1, 1); w.scene.add(parc);
  // le parcours : un huit, deux boucles qui se croisent
  const pts: [number, number][] = [];
  for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2, a = 105, den = 1 + Math.sin(t) ** 2; pts.push([a * Math.cos(t) / den * 1.2, a * Math.sin(t) * Math.cos(t) / den * 1.5]); }
  const p = new Parcours(pts, true);
  const HW = 4.5;
  const allee = new THREE.Mesh(p.ribbon(0, p.L, HW + 1.2, 0.08), M('#D9D4C6')); allee.receiveShadow = true; w.scene.add(allee);
  w.scene.add(new THREE.Mesh(p.ribbon(0, p.L, 0.8, 0.16), new THREE.MeshBasicMaterial({ color: '#FFD21F' })));
  // allées secondaires
  const o = {} as Pt;
  for (const [a, b] of [[[-150, -60], [150, 70]], [[-20, -150], [40, 150]]] as [number, number][][]) {
    const q = new Parcours([a, [(a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2 - 15], b]);
    const m = new THREE.Mesh(q.ribbon(0, q.L, 2.2, 0.06), M('#D9D4C6')); m.receiveShadow = true; w.scene.add(m);
  }
  // le plan d'eau
  const eau = new THREE.Mesh(new THREE.CircleGeometry(26, 32), M('#9DB8C7')); eau.rotation.x = -Math.PI / 2; eau.position.set(0, 0.1, 118); eau.scale.set(1.4, 1, 1); w.scene.add(eau);
  const berge = new THREE.Mesh(new THREE.RingGeometry(26, 28.5, 32), M('#D9D4C6')); berge.rotation.x = -Math.PI / 2; berge.position.set(0, 0.09, 118); berge.scale.set(1.4, 1, 1); w.scene.add(berge);
  // beaucoup d'arbres
  const trees: { x: number; z: number; k: number }[] = [];
  for (let i = 0; i < 520; i++) {
    const th = w.R() * 6.283, r = Math.sqrt(w.R()) * 145;
    const x = Math.cos(th) * r * 1.25, z = Math.sin(th) * r;
    if (p.dist(x, z) < 8.5 || Math.hypot(x / 1.4, z - 118) < 31 || Math.hypot(x, z) < 24) continue;
    trees.push({ x, z, k: 0.9 + w.R() * 0.7 });
  }
  arbres(w, trees);
  // la ville tout autour
  const builds: { x: number; z: number; w: number; d: number; h: number; ry: number }[] = [];
  for (let gx = -420; gx <= 420; gx += 28) for (let gz = -400; gz <= 400; gz += 28) {
    const x = gx + (w.R() - 0.5) * 8, z = gz + (w.R() - 0.5) * 8;
    if (Math.hypot(x / 1.25, z) < 168 || w.R() < 0.14) continue;
    builds.push({ x, z, w: 14 + w.R() * 9, h: 8 + w.R() * 14 + (w.R() < 0.05 ? 16 : 0), d: 14 + w.R() * 9, ry: (w.R() < 0.5 ? 0 : Math.PI / 2) + (w.R() - 0.5) * 0.1 });
  }
  immeubles(w, builds);
  // arche au départ, barrières, coureurs sur toute la boucle
  arche(w, p, 0, HW + 1.5, 'DÉPART');
  barrieres(w, p, -40, 40, HW);
  coureurs(w, p, 1100, 0, p.L, HW, { boucle: true, vitesse: 0.55 });
  // les supporters là où les boucles se croisent (au centre du huit)
  let sCross = 0, best = 1e9;
  for (let s = p.L * 0.2; s < p.L * 0.3; s++) { p.at(s, o); const d = Math.hypot(o.x, o.z); if (d < best) { best = d; sCross = s; } }
  supporters(w, p, sCross, HW, 90, true);
  supporters(w, p, sCross + p.L / 2, HW, 70, true);
  // le village : tentes près du départ
  const tents: [number, number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tents.push([-40 + i * 9, -118 + j * 9, i * 2 + j]);
  instanced(w, new THREE.BoxGeometry(5.6, 2.6, 5.6), M('#ffffff'), tents, ([x, z], d, c) => { d.position.set(x, 1.3, z); c.set('#FBFBFA'); });
  instanced(w, new THREE.ConeGeometry(4.4, 2.1, 4), new THREE.MeshLambertMaterial({ flatShading: true }), tents, ([x, z, k], d, c) => { d.position.set(x, 3.65, z); d.rotation.y = Math.PI / 4; c.set(LYCEES[k % LYCEES.length]); });
  confettis(w, 0, 0, 120);
  w.cible.set(0, 0, 4);
  return w;
}

/* ------------------------------------------------------------------ */
/* 3. Centre d'entraînement d'un club pro : terrains, buts, mâts         */
/* ------------------------------------------------------------------ */
function centreClub(): Monde {
  const w = monde(23, 240);
  // le domaine : pelouse claire
  const dom = new THREE.Mesh(new THREE.PlaneGeometry(330, 250), M('#B8C69A')); dom.rotation.x = -Math.PI / 2; dom.position.y = 0.04; dom.receiveShadow = true; w.scene.add(dom);
  // terrains de football, vus de trois quarts
  const terrains = [[-70, -45, 0], [40, -45, 0], [-70, 45, 0], [40, 45, 0]] as [number, number, number][];
  const ligne = new THREE.MeshBasicMaterial({ color: '#F4F5F2' });
  for (const [x, z] of terrains) {
    const g = new THREE.Group();
    const herbe = new THREE.Mesh(new THREE.BoxGeometry(100, 0.3, 64), M('#8FB56B')); herbe.position.y = 0.15; herbe.receiveShadow = true; g.add(herbe);
    // bandes de tonte
    for (let i = 0; i < 10; i += 2) { const b = new THREE.Mesh(new THREE.BoxGeometry(10, 0.32, 64), M('#86AD62')); b.position.set(-45 + i * 10, 0.15, 0); g.add(b); }
    const add = (bw: number, bd: number, bx: number, bz: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.05, bd), ligne); m.position.set(bx, 0.33, bz); g.add(m); };
    add(100, 0.5, 0, -32); add(100, 0.5, 0, 32); add(0.5, 64, -50, 0); add(0.5, 64, 50, 0); add(0.5, 64, 0, 0);
    add(16, 0.5, -42, -20); add(16, 0.5, -42, 20); add(0.5, 40, -34, 0); add(16, 0.5, 42, -20); add(16, 0.5, 42, 20); add(0.5, 40, 34, 0);
    const rond = new THREE.Mesh(new THREE.RingGeometry(8.8, 9.3, 32), ligne); rond.rotation.x = -Math.PI / 2; rond.position.y = 0.33; g.add(rond);
    // buts
    for (const sx of [-1, 1]) {
      const bg = new THREE.Group();
      const barre = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 7.4), M('#ffffff')); barre.position.set(0, 2.44, 0); bg.add(barre);
      for (const sz of [-1, 1]) { const pot = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.44, 0.25), M('#ffffff')); pot.position.set(0, 1.22, sz * 3.7); bg.add(pot); }
      const filet = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 7.3), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 })); filet.position.set(sx * 0.9, 1.1, 0); bg.add(filet);
      bg.position.set(sx * 50.5, 0.3, 0); g.add(bg);
    }
    g.position.set(x, 0, z); w.scene.add(g);
  }
  // mâts d'éclairage autour du terrain principal
  const mats: [number, number][] = [[-125, -85], [-15, -85], [-125, -5], [-15, -5]];
  instanced(w, new THREE.CylinderGeometry(0.35, 0.6, 26, 8), M('#C3C9CF'), mats, ([x, z], d) => d.position.set(x, 13, z));
  instanced(w, new THREE.BoxGeometry(4.5, 2.2, 1.2), M('#1F2329'), mats, ([x, z], d) => { d.position.set(x, 26.5, z); d.rotation.y = Math.atan2(-70 - x, -45 - z); });
  // bâtiment bas et petite tribune
  immeubles(w, [{ x: -15, z: 112, w: 70, d: 16, h: 6.5, ry: 0 }, { x: 45, z: 112, w: 28, d: 14, h: 5, ry: 0 }]);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(60, 1.2, 2.2), M(i % 2 ? '#F4F5F2' : '#E4E7EA')); m.position.set(-70, 0.6 + i * 1.1, -85 - i * 2.2); m.castShadow = true; m.receiveShadow = true; w.scene.add(m); }
  const toit = new THREE.Mesh(new THREE.BoxGeometry(62, 0.5, 12), M('#AEB6C0')); toit.position.set(-70, 7.5, -89); toit.castShadow = true; w.scene.add(toit);
  instanced(w, new THREE.BoxGeometry(0.4, 7.2, 0.4), M('#1F2329'), [-98, -70, -42], (x, d) => d.position.set(x, 3.6, -94));
  // le parcours : il contourne les terrains
  const p = new Parcours([[-135, -95], [100, -95], [112, -60], [112, 60], [100, 95], [-20, 96], [-120, 96], [-137, 60], [-137, -60]], true);
  const HW = 5;
  const chemin = new THREE.Mesh(p.ribbon(0, p.L, HW + 1, 0.1), M('#D9DDE1')); chemin.receiveShadow = true; w.scene.add(chemin);
  w.scene.add(new THREE.Mesh(p.ribbon(0, p.L, 0.8, 0.18), new THREE.MeshBasicMaterial({ color: '#FFD21F' })));
  const o = {} as Pt;
  const S0 = 40;
  arche(w, p, S0, HW + 1.5, 'DÉPART');
  barrieres(w, p, S0 - 40, S0 + 50, HW);
  coureurs(w, p, 900, 0, p.L, HW, { boucle: true, vitesse: 0.55 });
  supporters(w, p, S0 + 20, HW, 60, true);
  // arbres autour du domaine, clôture
  const trees: { x: number; z: number; k: number }[] = [];
  for (let i = 0; i < 160; i++) { const x = (w.R() - 0.5) * 360, z = (w.R() - 0.5) * 290; if (Math.abs(x) < 150 && Math.abs(z) < 110) continue; trees.push({ x, z, k: 0.9 + w.R() * 0.6 }); }
  arbres(w, trees);
  // la ville, au loin
  const builds: { x: number; z: number; w: number; d: number; h: number; ry: number }[] = [];
  for (let gx = -480; gx <= 480; gx += 30) for (let gz = -420; gz <= 420; gz += 30) {
    const x = gx + (w.R() - 0.5) * 8, z = gz + (w.R() - 0.5) * 8;
    if ((Math.abs(x) < 200 && Math.abs(z) < 150) || w.R() < 0.2) continue;
    builds.push({ x, z, w: 14 + w.R() * 9, h: 7 + w.R() * 12, d: 14 + w.R() * 9, ry: (w.R() < 0.5 ? 0 : Math.PI / 2) + (w.R() - 0.5) * 0.1 });
  }
  immeubles(w, builds);
  confettis(w, p.at(S0, o).x, o.z, 100);
  w.cible.set(-10, 0, 0);
  return w;
}

const SCENES: Record<string, () => Monde> = { 'lieu-centre': centreVille, 'lieu-parc': grandParc, 'lieu-club': centreClub };

/* Même angle pour les trois : trois quarts avant gauche, 32° au-dessus de l'horizon. */
const AZIMUT = -0.62, ELEVATION = 0.44;
function placerCamera(w: Monde, t: number, vivante: boolean) {
  const az = AZIMUT + (vivante ? Math.sin(t * 0.045) * 0.08 : 0);
  const d = w.distance;
  w.camera.position.set(
    w.cible.x + Math.sin(az) * Math.cos(ELEVATION) * d,
    w.cible.y + Math.sin(ELEVATION) * d,
    w.cible.z + Math.cos(az) * Math.cos(ELEVATION) * d,
  );
  w.camera.lookAt(w.cible.x, w.cible.y + 6, w.cible.z);
  w.sun.target.position.copy(w.cible);
}

export interface Options { fixe?: boolean; largeur?: number; hauteur?: number; pixelRatio?: number }

/* Monte une maquette vivante dans une figure [data-maquette]. */
export async function monterMaquette(figure: HTMLElement, opts: Options = {}) {
  const id = figure.dataset.maquette || '';
  const build = SCENES[id];
  const canvas = figure.querySelector<HTMLCanvasElement>('canvas');
  if (!build || !canvas) return null;
  try { await (document as any).fonts?.load('900 40px "Big Shoulders Display"'); } catch { /* police de repli */ }

  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.fixe }); }
  catch { return null; }
  renderer.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const w = build();
  function resize() {
    const W = opts.largeur || figure.clientWidth || 800, H = opts.hauteur || figure.clientHeight || Math.round(W * 9 / 16);
    renderer.setSize(W, H, false);
    w.camera.aspect = W / H; w.camera.updateProjectionMatrix();
  }
  resize();
  canvas.hidden = false;

  let t = 0, last = performance.now(), visible = true, running = true, first = true;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) last = performance.now(); }, { rootMargin: '100px' });
  io.observe(figure);
  const ro = new ResizeObserver(() => resize());
  if (!opts.fixe) ro.observe(figure);

  function frame(now: number) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    t += dt;
    w.anim.forEach((f) => f(t, dt));
    placerCamera(w, t, !opts.fixe);
    renderer.render(w.scene, w.camera);
    if (first) { first = false; figure.classList.add('vivante'); }
  }

  if (opts.fixe) {
    w.anim.forEach((f) => f(12, 0.016));
    placerCamera(w, 0, false);
    renderer.render(w.scene, w.camera);
    figure.classList.add('vivante');
    return { renderer, canvas, arreter() { renderer.dispose(); } };
  }
  requestAnimationFrame(frame);
  return { renderer, canvas, arreter() { running = false; io.disconnect(); ro.disconnect(); renderer.dispose(); } };
}
