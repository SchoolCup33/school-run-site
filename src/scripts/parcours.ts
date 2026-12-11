/* Le parcours : la page est une course de 5 km, vue de dessus comme sur la maquette.
   Dans la marge gauche, une route serpente du départ (haut) à l'arrivée (bas). Le ruban jaune du
   parcours se peint au défilement, un petit peloton descend la route, des bornes kilométriques
   et des arbres d'automne bordent le tracé. Devant chaque choix ouvert, la route se divise. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const NS = 'http://www.w3.org/2000/svg';
const TITRE = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const AUTOMNE = ['#C8562B', '#D9822B', '#A63D2F', '#D9A441', '#8A9A4B'];
const LYCEES = ['#17A865', '#E5383B', '#FF7A1A', '#12B5C6', '#8E5BEF', '#F0569D'];
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
const texte = (x: number, y: number, t: string, taille: number, attrs: Record<string, string | number> = {}) => {
  const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': TITRE, 'font-weight': 900, 'font-size': taille, fill: '#15181D', 'letter-spacing': 0.4, ...attrs });
  e.textContent = t;
  return e;
};
// un hasard stable : le tracé est le même à chaque visite
const alea = (i: number) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

export function initParcours() {
  const conteneur = document.querySelector<HTMLElement>('[data-parcours]');
  const svg = document.querySelector<SVGSVGElement>('[data-parcours-svg]');
  const page = document.querySelector<HTMLElement>('[data-page]');
  const borne = document.querySelector<HTMLElement>('[data-borne]');
  if (!conteneur || !svg || !page) return;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  let reperes: { y: number; km: number; label: string }[] = [];
  let triggers: ScrollTrigger[] = [];
  const nettoyage: (() => void)[] = [];
  let labels: Record<string, string> = {};
  try { labels = JSON.parse(document.querySelector('[data-navigation]')?.textContent || '{}'); } catch { labels = {}; }

  function construire() {
    triggers.forEach((t) => t.kill());
    triggers = [];
    nettoyage.splice(0).forEach((f) => f());
    svg.innerHTML = '';
    const H = page.offsetHeight; // hauteur de la page elle-même, sans le débordement du dessin (sinon la page grandit à chaque recalcul)
    const Wc = conteneur.getBoundingClientRect().width;
    const etroit = Wc < 48;      // téléphone : une route fine, sans décor
    const large = Wc >= 72;      // ordinateur : bornes, arbres, portes
    const route = etroit ? 8 : Math.min(26, Wc * 0.3);
    const cx = etroit ? Wc * 0.5 : Wc * 0.5;
    const amp = etroit ? Math.max(0, (Wc - route) / 2 - 2) : Math.max(6, Math.min(26, (Wc - route) / 2 - 14));
    svg.setAttribute('viewBox', `0 0 ${Math.max(Wc, 1)} ${H}`);
    svg.setAttribute('width', String(Wc));
    svg.setAttribute('height', String(H));
    svg.style.height = `${H}px`;
    const pageTop = page.getBoundingClientRect().top + window.scrollY;
    const yDe = (e: Element) => e.getBoundingClientRect().top + window.scrollY - pageTop;
    const yDebut = large ? 96 : 72, yFin = H - (large ? 72 : 40);

    // 1. Les repères : où tombe chaque kilomètre sur la page
    reperes = [];
    document.querySelectorAll<HTMLElement>('section[data-km]').forEach((sec) => {
      const km = Number(sec.dataset.km);
      reperes.push({ y: sec.id === 'depart' ? 0 : yDe(sec) + 8, km, label: (labels[sec.id] || '').trim() });
    });
    const yDuKm = (k: number) => {
      for (let i = 0; i < reperes.length - 1; i++) {
        const a = reperes[i], b = reperes[i + 1];
        if (k >= a.km && k <= b.km) return a.y + ((k - a.km) / Math.max(0.001, b.km - a.km)) * (b.y - a.y);
      }
      return yFin;
    };

    // 2. La route serpente : des points de passage, puis une courbe lisse qui les relie
    const pas = etroit ? 900 : 640;
    const pts: { x: number; y: number }[] = [{ x: cx, y: yDebut }];
    const n = Math.max(2, Math.round((yFin - yDebut) / pas));
    for (let i = 1; i < n; i++) {
      const y = yDebut + ((yFin - yDebut) * i) / n;
      const signe = i % 2 ? 1 : -1;
      pts.push({ x: cx + signe * amp * (0.55 + 0.45 * alea(i)), y });
    }
    pts.push({ x: cx, y: yFin });
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], ym = (a.y + b.y) / 2;
      d += ` C${a.x},${ym} ${b.x},${ym} ${b.x},${b.y}`;
    }
    // des échantillons pour retrouver la route à n'importe quelle hauteur
    const sonde = el('path', { d }) as SVGPathElement;
    const Ltot = sonde.getTotalLength();
    const ech: { x: number; y: number; l: number }[] = [];
    for (let l = 0; l <= Ltot; l += 12) { const p = sonde.getPointAtLength(l); ech.push({ x: p.x, y: p.y, l }); }
    { const p = sonde.getPointAtLength(Ltot); ech.push({ x: p.x, y: p.y, l: Ltot }); }
    const aY = (y: number) => {
      let lo = 0, hi = ech.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ech[m].y < y) lo = m; else hi = m; }
      const a = ech[lo], b = ech[hi], f = b.y === a.y ? 0 : Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y)));
      return { x: a.x + (b.x - a.x) * f, l: a.l + (b.l - a.l) * f };
    };

    // 3. Le décor, derrière la route : arbres d'automne
    if (large) {
      const arbres = el('g', { class: 'arbres' });
      for (let y = yDebut + 160, i = 0; y < yFin - 120; y += 340 + alea(i) * 260, i++) {
        const cote = i % 2 ? 1 : -1;
        const r = 6 + alea(i + 50) * 5;
        const x = aY(y).x + cote * (route / 2 + 10 + r + alea(i + 90) * 6);
        if (x - r < 2 || x + r > Wc - 2) continue;
        const g = el('g', { class: 'arbre', transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` });
        g.append(el('rect', { x: -1.2, y: r * 0.5, width: 2.4, height: r * 0.9, fill: '#6b4a2b' }));
        g.append(el('circle', { cx: 0, cy: 0, r, fill: AUTOMNE[i % AUTOMNE.length] }));
        g.append(el('path', { d: `M${-r * 0.2},${-r * 0.9} L${r * 0.75},${-r * 0.35} L${r * 0.1},${r * 0.1} Z`, fill: '#fff', 'fill-opacity': 0.22 }));
        arbres.append(g);
      }
      svg.append(arbres);
    }

    // 4. La route : asphalte, bord clair, et l'axe peint en pointillés
    svg.append(el('path', { class: 'route-bord', d, 'stroke-width': route + 3 }));
    svg.append(el('path', { class: 'route', d, 'stroke-width': route }));
    svg.append(el('path', { class: 'route-axe', d, 'stroke-width': etroit ? 1 : 1.5 }));

    // 5. Les bifurcations : devant chaque choix ouvert, des tracés possibles se détachent de la route
    const fourches: SVGPathElement[] = [];
    document.querySelectorAll<HTMLElement>('[data-choix]').forEach((bloc) => {
      const options = bloc.querySelectorAll('[data-option]:not(.option-repliee)').length;
      if (options < 2) return;
      const y0 = yDe(bloc) + 24, y1 = y0 + bloc.offsetHeight - 48;
      if (y1 - y0 < 300) return;
      const rampe = 140;
      const ecartMax = etroit ? 5 : Math.min(14, (Wc - route) / 2 / Math.max(1, options - 1));
      for (let k = 1; k < options; k++) {
        const dx = k * ecartMax * (k % 2 ? 1 : -1) * (etroit ? 1 : 1);
        let dd = '';
        for (let y = y0; y <= y1; y += 20) {
          const t = y < y0 + rampe ? (y - y0) / rampe : y > y1 - rampe ? (y1 - y) / rampe : 1;
          const e = t * t * (3 - 2 * t);
          const p = aY(y);
          dd += `${dd ? ' L' : 'M'}${(p.x + dx * e).toFixed(1)},${y.toFixed(1)}`;
        }
        const p = el('path', { class: 'fourche', d: dd }) as SVGPathElement;
        svg.append(p);
        fourches.push(p);
      }
      const a = aY(y0), b = aY(y1);
      svg.append(el('circle', { class: 'point', cx: a.x, cy: y0, r: etroit ? 3 : 4.5 }));
      svg.append(el('circle', { class: 'point', cx: b.x, cy: y1, r: etroit ? 3 : 4.5 }));
    });

    // 6. Le ruban jaune : la partie du parcours déjà courue
    const trace = el('path', { class: 'trace', d, 'stroke-width': etroit ? 3 : Math.max(4, route * 0.34) }) as SVGPathElement;
    svg.append(trace);

    // 7. Les bornes kilométriques, au bord de la route
    if (!etroit) {
      for (let k = 1; k <= 4; k++) {
        const y = yDuKm(k);
        const { x } = aY(y);
        const cote = k % 2 ? 1 : -1;
        const w = 40, h = 20;
        let px = x + cote * (route / 2 + 6);
        if (cote < 0) px -= w;
        px = Math.max(2, Math.min(px, Wc - w - 2));
        const g = el('g', { class: 'km-panneau', transform: `translate(${px.toFixed(1)},${(y - h / 2).toFixed(1)})` });
        g.append(el('rect', { x: 0, y: 0, width: w, height: h, fill: '#FFD21F', stroke: '#15181D', 'stroke-width': 2 }));
        g.append(texte(w / 2, h - 5.5, `KM ${k}`, 12.5));
        svg.append(g);
      }
    }

    // 8. La porte de départ et l'arrivée
    const dep = aY(yDebut + 1).x;
    if (large) {
      const demi = route / 2 + 8;
      const porte = el('g', { class: 'porte' });
      porte.append(el('rect', { x: dep - demi - 2, y: yDebut - 26, width: 4, height: 30, fill: '#F4F5F2', stroke: '#15181D', 'stroke-width': 1.5 }));
      porte.append(el('rect', { x: dep + demi - 2, y: yDebut - 26, width: 4, height: 30, fill: '#F4F5F2', stroke: '#15181D', 'stroke-width': 1.5 }));
      porte.append(el('rect', { x: dep - demi - 4, y: yDebut - 40, width: demi * 2 + 8, height: 16, fill: '#FFD21F', stroke: '#15181D', 'stroke-width': 1.5 }));
      porte.append(texte(dep, yDebut - 28, 'DÉPART', 11));
      svg.append(porte);
    }
    svg.append(el('rect', { class: 'ligne-depart', x: dep - route / 2, y: yDebut - 2, width: route, height: 3, fill: '#F4F5F2' }));
    const arr = aY(yFin - 1).x;
    const dam = el('g', { class: 'damier' });
    const c = Math.max(2.5, route / 6), cols = 6, lignes = 2;
    for (let i = 0; i < cols; i++) for (let j = 0; j < lignes; j++) {
      dam.append(el('rect', { x: arr - (cols * c) / 2 + i * c, y: yFin - lignes * c + j * c, width: c, height: c, fill: (i + j) % 2 ? '#15181D' : '#F4F5F2' }));
    }
    svg.append(dam);
    if (large) {
      const demi = route / 2 + 8;
      const arche = el('g', { class: 'arche' });
      arche.append(el('rect', { x: arr - demi - 4, y: yFin + 10, width: demi * 2 + 8, height: 16, fill: '#FFD21F', stroke: '#15181D', 'stroke-width': 1.5 }));
      arche.append(texte(arr, yFin + 22, 'ARRIVÉE', 11));
      svg.append(arche);
    }

    // 9. Le peloton : un coureur de tête et ses poursuivants, chacun à la couleur de son lycée
    const peloton = el('g', { class: 'peloton' });
    const suiveurs: SVGCircleElement[] = [];
    const rs = etroit ? 2.2 : 3.4;
    for (let i = 0; i < LYCEES.length; i++) {
      const s = el('circle', { r: rs, fill: LYCEES[i], stroke: '#15181D', 'stroke-width': 0.8 }) as SVGCircleElement;
      peloton.append(s);
      suiveurs.push(s);
    }
    const tete = el('g', { class: 'tete' });
    const rt = etroit ? 4.5 : 7;
    tete.append(el('circle', { r: rt, fill: '#F4F5F2', stroke: '#15181D', 'stroke-width': 1.6 }));
    tete.append(el('rect', { x: -rt * 0.6, y: -rt * 0.75, width: rt * 1.2, height: rt * 0.42, fill: '#2F5BEA' }));
    peloton.append(tete);
    svg.append(peloton);
    // 10. La chorégraphie : le peloton reste toujours à l'écran (un peu au-dessus du milieu),
    //     le ruban se peint derrière lui, les fourches apparaissent quand on les atteint
    const avancer = () => {
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const pageTopNow = page.getBoundingClientRect().top + window.scrollY;
      // la hauteur visée dans la page : 42 % de l'écran au départ, le bas de l'écran à l'arrivée
      const yVise = window.scrollY - pageTopNow + vh * (0.42 + 0.5 * p);
      const y = Math.max(yDebut, Math.min(yFin, yVise));
      const { l } = aY(y);
      trace.style.strokeDashoffset = `${Math.max(0, Ltot - l)}`;
      placerA(l);
    };
    const placerA = (l: number) => {
      const pt = sonde.getPointAtLength(l);
      tete.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      suiveurs.forEach((s, i) => {
        const back = (i + 1) * (etroit ? 7 : 11) + (i % 2) * 3;
        const q = sonde.getPointAtLength(Math.max(0, l - back));
        const lat = ((i % 3) - 1) * (etroit ? 1.6 : 3.2);
        s.setAttribute('cx', (q.x + lat).toFixed(1));
        s.setAttribute('cy', q.y.toFixed(1));
      });
    };
    if (reduit) {
      trace.style.strokeDasharray = 'none';
      placerA(Ltot);
      return;
    }
    trace.style.strokeDasharray = `${Ltot}`;
    trace.style.strokeDashoffset = `${Ltot}`;
    avancer();
    let demande = 0;
    const surScroll = () => { if (!demande) demande = requestAnimationFrame(() => { demande = 0; avancer(); }); };
    window.addEventListener('scroll', surScroll, { passive: true });
    nettoyage.push(() => window.removeEventListener('scroll', surScroll));
    fourches.forEach((p) => {
      const l = p.getTotalLength();
      p.style.strokeDasharray = `${l}`;
      p.style.strokeDashoffset = `${l}`;
      triggers.push(
        gsap.to(p, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 },
        }).scrollTrigger!
      );
    });
  }

  function majBorne() {
    if (!borne || !reperes.length) return;
    const y = window.scrollY + window.innerHeight * 0.5;
    const pageTop = page!.getBoundingClientRect().top + window.scrollY;
    const yy = y - pageTop;
    let km = 0, label = reperes[0].label;
    for (let i = 0; i < reperes.length; i++) {
      const a = reperes[i], b = reperes[i + 1];
      if (!b || yy < b.y) {
        if (b) { const f = Math.max(0, Math.min(1, (yy - a.y) / Math.max(1, b.y - a.y))); km = a.km + (b.km - a.km) * f; }
        else km = a.km;
        label = a.label;
        break;
      }
    }
    const txt = `KM ${km.toFixed(1).replace('.', ',')}`;
    const kmEl = borne.querySelector('[data-borne-km]')!;
    if (kmEl.textContent !== txt) kmEl.textContent = txt;
    const ouEl = borne.querySelector('[data-borne-ou]')!;
    if (ouEl.textContent !== label) ouEl.textContent = label;
    const resteEl = borne.querySelector('[data-borne-reste]');
    if (resteEl) {
      const reste = Math.max(0, 5 - km);
      const txtReste = reste < 0.05 ? 'Arrivée' : `encore ${reste.toFixed(1).replace('.', ',')} km`;
      if (resteEl.textContent !== txtReste) resteEl.textContent = txtReste;
    }
    borne.classList.toggle('visible', window.scrollY > window.innerHeight * 0.6);
  }

  const reconstruire = () => { construire(); majBorne(); ScrollTrigger.refresh(); };
  construire();
  majBorne();
  window.addEventListener('scroll', majBorne, { passive: true });
  let tempo = 0;
  const ro = new ResizeObserver(() => { clearTimeout(tempo); tempo = window.setTimeout(reconstruire, 150); });
  ro.observe(page);
  document.fonts?.ready.then(() => setTimeout(reconstruire, 50));
  window.addEventListener('load', () => setTimeout(reconstruire, 100));
}
