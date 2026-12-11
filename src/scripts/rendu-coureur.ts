/* Rend un seul grand coureur, dans le langage exact de la maquette 3D (volumes simples, facettes, dossard),
   sur fond transparent. Sert uniquement à produire l'image public/img/coureur.webp (voir scripts/capturer-coureur.mjs). */
import * as THREE from 'three';

type Piece = { pos: Float32Array; rig: [number, number, number]; col: [number, number, number] };

export async function rendreCoureur(canvas: HTMLCanvasElement, opts: { largeur: number; hauteur: number; maillot: string; peau: string; cheveux: string; numero: string; prenom: string; queue?: boolean }) {
  const lin = (hex: string): [number, number, number] => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const SHIRT = lin(opts.maillot), SKIN = lin(opts.peau), HAIR = lin(opts.cheveux), INK = lin('#1B1E24'), WHITE = lin('#F4F5F2');
  const pieces: Piece[] = [];
  const piece = (geo: THREE.BufferGeometry, x: number, y: number, z: number, col: [number, number, number], rig: [number, number, number] = [0, 0, 0]) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.translate(x, y, z);
    pieces.push({ pos: g.attributes.position.array as Float32Array, rig, col });
  };
  const tube = (rt: number, rb: number, h: number, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const blob = (r: number, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const squash = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.scale(x, y, z); return g; };

  piece(squash(tube(0.235, 0.17, 0.5, 7), 1, 1, 0.6), 0, 1.2, 0, SHIRT);            // maillot
  piece(squash(tube(0.175, 0.19, 0.2, 7), 1, 1, 0.66), 0, 0.87, 0, INK);            // short
  piece(tube(0.06, 0.07, 0.1, 5), 0, 1.49, 0, SKIN);                                 // cou
  piece(blob(0.15, 1), 0, 1.66, 0.005, SKIN);                                        // tête
  piece(squash(blob(0.158, 1), 1, 0.86, 1), 0, 1.705, -0.035, HAIR);                 // cheveux
  if (opts.queue) piece(squash(blob(0.07, 0), 0.8, 1.7, 0.8), 0, 1.6, -0.19, HAIR);  // queue de cheval
  for (const s of [-1, 1]) {
    piece(blob(0.078, 0), s * 0.262, 1.385, 0, SHIRT);                               // manche
    piece(tube(0.054, 0.046, 0.27, 5), s * 0.275, 1.27, 0, SKIN, [1, s, 0]);         // bras
    piece(tube(0.046, 0.038, 0.26, 5), s * 0.275, 1.01, 0, SKIN, [1, s, 1]);         // avant-bras
    piece(blob(0.05, 0), s * 0.275, 0.855, 0, SKIN, [1, s, 1]);                      // main
    piece(tube(0.088, 0.082, 0.2, 6), s * 0.095, 0.79, 0, INK, [2, s, 0]);           // jambe du short
    piece(tube(0.078, 0.06, 0.42, 6), s * 0.095, 0.7, 0, SKIN, [2, s, 0]);           // cuisse
    piece(tube(0.06, 0.043, 0.42, 6), s * 0.095, 0.29, 0, SKIN, [2, s, 1]);          // tibia
    piece(new THREE.BoxGeometry(0.1, 0.085, 0.25), s * 0.095, 0.045, 0.045, WHITE, [2, s, 1]); // chaussure
  }

  /* La foulée : même cinématique que la maquette (hanches, genoux, épaules, coudes), figée en pleine extension. */
  const u0 = Math.PI / 2, run = 1;
  const swing = (p: THREE.Vector3, a: number) => { const c = Math.cos(a), s = Math.sin(a); return new THREE.Vector3(p.x, c * p.y + s * p.z, -s * p.y + c * p.z); };
  const pose = (p: THREE.Vector3, rig: [number, number, number]) => {
    const u = u0 + (rig[1] > 0 ? 0 : Math.PI);
    if (rig[0] === 2) {
      const H = new THREE.Vector3(rig[1] * 0.095, 0.9, 0), K = new THREE.Vector3(rig[1] * 0.095, 0.5, 0);
      if (rig[2] > 0.5) p = K.clone().add(swing(p.clone().sub(K), -(0.1 + 1.3 * Math.max(0, Math.sin(u - 3.64))) * run));
      p = H.clone().add(swing(p.clone().sub(H), 0.8 * Math.sin(u) * run));
    } else if (rig[0] === 1) {
      const S = new THREE.Vector3(rig[1] * 0.275, 1.4, 0), E = new THREE.Vector3(rig[1] * 0.275, 1.14, 0);
      if (rig[2] > 0.5) p = E.clone().add(swing(p.clone().sub(E), 0.2 + 1.3 * run));
      p = S.clone().add(swing(p.clone().sub(S), -0.9 * Math.sin(u) * run));
    }
    const W = new THREE.Vector3(0, 0.9, 0);
    return W.clone().add(swing(p.clone().sub(W), -0.13 * run));
  };
  const nv = pieces.reduce((a, q) => a + q.pos.length / 3, 0);
  const gPos = new Float32Array(nv * 3), gCol = new Float32Array(nv * 3);
  let k = 0;
  for (const q of pieces) for (let i = 0; i < q.pos.length; i += 3, k += 3) {
    const p = pose(new THREE.Vector3(q.pos[i], q.pos[i + 1], q.pos[i + 2]), q.rig);
    gPos[k] = p.x; gPos[k + 1] = p.y; gPos[k + 2] = p.z; gCol.set(q.col, k);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  geo.computeVertexNormals();
  const corps = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  corps.castShadow = true;

  /* Le dossard : bandeau couleur du lycée, numéro, prénom, les quatre trous. */
  await document.fonts.load('900 100px "Big Shoulders Display"').catch(() => {});
  const c = document.createElement('canvas'); c.width = 512; c.height = 400;
  const g = c.getContext('2d')!;
  const FONT = (w: number, s: number) => `${w} ${s}px "Big Shoulders Display", Impact, sans-serif`;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 400);
  g.fillStyle = opts.maillot; g.fillRect(0, 0, 512, 80);
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = FONT(900, 50); g.fillText('SCHOOL RUN', 32, 44);
  g.textAlign = 'right'; g.fillText('5 KM', 480, 44);
  g.fillStyle = '#111'; g.textAlign = 'center'; g.font = FONT(900, 208); g.fillText(opts.numero, 256, 186);
  g.font = FONT(900, 60); g.fillText(opts.prenom, 256, 300);
  g.strokeStyle = '#9AA1AA'; g.lineWidth = 4; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(28, 348); g.lineTo(484, 348); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#9AA1AA'; for (const [hx, hy] of [[22, 102], [490, 102], [22, 378], [490, 378]]) { g.beginPath(); g.arc(hx, hy, 9, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const bibGeo = new THREE.PlaneGeometry(0.36, 0.28); bibGeo.rotateX(0.078); bibGeo.translate(0, 1.2, 0.131);
  { // même inclinaison du buste que le corps
    const a = bibGeo.attributes.position; const W = new THREE.Vector3(0, 0.9, 0);
    for (let i = 0; i < a.count; i++) { const p = W.clone().add(swing(new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)).sub(W), -0.13)); a.setXYZ(i, p.x, p.y, p.z); }
    bibGeo.computeVertexNormals();
  }
  const bib = new THREE.Mesh(bibGeo, new THREE.MeshLambertMaterial({ map: tex }));

  /* Scène : lumière douce d'après-midi, ombre portée au sol, fond transparent. */
  const scene = new THREE.Scene();
  const groupe = new THREE.Group(); groupe.add(corps, bib); groupe.rotation.y = -0.62; scene.add(groupe);
  const sol = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.ShadowMaterial({ opacity: 0.32 }));
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  scene.add(new THREE.HemisphereLight(0xE6EAEE, 0x8A8F96, 1.35));
  const sun = new THREE.DirectionalLight(0xFFF4E0, 2.1); sun.position.set(2.4, 4.2, 2.6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -2; sun.shadow.camera.right = sun.shadow.camera.top = 2; sun.shadow.radius = 4;
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(26, opts.largeur / opts.hauteur, 0.1, 50);
  cam.position.set(1.9, 1.35, 5.2); cam.lookAt(0.02, 0.98, 0);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(opts.largeur, opts.hauteur, false); r.setClearColor(0x000000, 0);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace;
  r.render(scene, cam);
  return r;
}
