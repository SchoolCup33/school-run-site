/* Mode présentation : flèches et barre d'espace pour passer d'une section à l'autre.
   Touche P pour l'activer ou le quitter. ?presentation=1 l'active au chargement. */
export function initPresentation() {
  const sections = () => Array.from(document.querySelectorAll<HTMLElement>('main > section.section, main section.section'));
  const aide = document.querySelector<HTMLElement>('[data-aide-presentation]');
  let actif = new URLSearchParams(location.search).has('presentation');
  let minuterie = 0;

  const montrerAide = () => {
    if (!aide) return;
    aide.classList.add('visible');
    clearTimeout(minuterie);
    minuterie = window.setTimeout(() => aide.classList.remove('visible'), 4000);
  };

  function courante(): number {
    const y = window.scrollY + window.innerHeight * 0.35;
    const s = sections();
    let i = 0;
    s.forEach((sec, k) => { if (sec.offsetTop <= y) i = k; });
    return i;
  }
  function aller(delta: number) {
    const s = sections();
    const i = Math.max(0, Math.min(s.length - 1, courante() + delta));
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: s[i].offsetTop, behavior: reduit ? 'auto' : 'smooth' });
  }

  document.addEventListener('keydown', (e) => {
    const cible = e.target as HTMLElement | null;
    if (cible && (cible.tagName === 'INPUT' || cible.tagName === 'TEXTAREA' || cible.tagName === 'VIDEO' || cible.isContentEditable)) return;
    if (e.key === 'p' || e.key === 'P') {
      actif = !actif;
      document.documentElement.classList.toggle('presentation', actif);
      if (actif) montrerAide(); else aide?.classList.remove('visible');
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' && actif) { e.preventDefault(); aller(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' && actif) { e.preventDefault(); aller(-1); }
    else if (actif && (e.key === ' ' || e.key === 'PageDown')) { e.preventDefault(); aller(e.shiftKey ? -1 : 1); }
    else if (actif && e.key === 'PageUp') { e.preventDefault(); aller(-1); }
  });

  if (actif) { document.documentElement.classList.add('presentation'); montrerAide(); }
}
