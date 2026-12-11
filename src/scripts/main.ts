import { initVideo } from './video';
import { initParcours } from './parcours';
import { initPresentation } from './presentation';
import { dessinerSas } from './sas';

const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function demarrer() {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-sas]').forEach(dessinerSas);
  initVideo();
  initAncres();
  initParcours();
  initPresentation();
  initMaquettes();

}

/* Les maquettes vivantes : Three.js chargé seulement à l'approche, sur ordinateur, avec WebGL. */
function initMaquettes() {
  const figures = Array.from(document.querySelectorAll<HTMLElement>('[data-maquette]'));
  if (!figures.length) return;
  const grand = matchMedia('(min-width: 900px) and (hover: hover)').matches;
  if (!grand || reduit()) return;
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { webgl = false; }
  if (!webgl) return;

  let charge: Promise<typeof import('./maquettes')> | null = null;
  const obs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      charge ??= import('./maquettes');
      charge.then((m) => m.monterMaquette(e.target as HTMLElement)).catch(() => { /* on garde l'image fixe */ });
    }
  }, { rootMargin: '600px 0px' });
  figures.forEach((f) => obs.observe(f));
}

/* Les liens internes font défiler la page sans écrire d'ancre dans l'adresse :
   le lien copié depuis la barre d'adresse reste toujours le lien de la page d'accueil. */
function initAncres() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const cible = document.getElementById(a.getAttribute('href')!.slice(1));
    if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    cible.setAttribute('tabindex', '-1');
    cible.focus({ preventScroll: true });
  });
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}
