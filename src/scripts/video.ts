/* Le film : affiche d'abord, lecture au clic avec le son et les contrôles. Jamais de lecture automatique. */
export function initVideo() {
  const lecteur = document.querySelector<HTMLElement>('[data-lecteur]');
  if (!lecteur) return;
  const affiche = lecteur.querySelector<HTMLButtonElement>('[data-lire]')!;
  const video = lecteur.querySelector<HTMLVideoElement>('video')!;

  function lire() {
    if (!video.src) video.src = video.dataset.src || '';
    affiche.hidden = true;
    video.hidden = false;
    video.muted = false;
    const p = video.play();
    if (p) p.catch(() => { /* l'utilisateur lancera avec les contrôles */ });
    video.focus({ preventScroll: true });
  }
  affiche.addEventListener('click', lire);

  document.querySelectorAll<HTMLAnchorElement>('[data-lire-film]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      lecteur.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      setTimeout(lire, 350);
    });
  });
}
