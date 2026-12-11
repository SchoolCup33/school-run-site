/**
 * Le code d'accès, commun à Cloudflare Pages (functions/_middleware.ts) et à Vercel (middleware.ts).
 *
 *  - Le code attendu est dans la variable d'environnement ACCESS_CODE.
 *  - Sans cette variable (en local), le site s'ouvre sans code.
 *  - Un cookie de session signé (HMAC du code) ouvre le site pendant 30 jours.
 *  - Tout est protégé : pages, images, vidéo, polices. Seules la page du code
 *    elle-même, ses polices, le logo et l'image de partage passent.
 */


export const COOKIE = 'sr_acces';
const DUREE = 60 * 60 * 24 * 30; // 30 jours

export const ENTETES_COMMUNES: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Cache-Control': 'private, no-store',
};

async function signature(code: string, sel: string): Promise<string> {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode('school-run:' + sel));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function lireCookie(req: Request): string | null {
  const brut = req.headers.get('Cookie') || '';
  const m = brut.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function memeTexte(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function pageCode(erreur: boolean, retour: string, origine: string): Response {
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>School Run · Accès</title>
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="description" content="School Run : le super cross inter-lycées. Document de travail, accès réservé.">
<meta property="og:title" content="School Run · Le super cross inter-lycées">
<meta property="og:description" content="5 km, 5 villes, automne 2027. Document de travail confidentiel.">
<meta property="og:image" content="${origine}/img/partage.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo/favicon.svg" type="image/svg+xml">
<style>
@font-face{font-family:'Big Shoulders Display';src:url('/fonts/big-shoulders-display.woff2') format('woff2-variations');font-weight:100 900;font-display:swap}
@font-face{font-family:'Schibsted Grotesk';src:url('/fonts/schibsted-grotesk.woff2') format('woff2-variations');font-weight:400 900;font-display:swap}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:#15181D;color:#F4F5F2;font-family:'Schibsted Grotesk',Arial,sans-serif;font-size:17px;line-height:1.5}
body{display:grid;grid-template-rows:auto 1fr;min-height:100vh}
.bandeau{background:#FFD21F;color:#15181D;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;text-align:center;padding:7px 12px}
main{display:grid;place-items:center;padding:40px 20px}
.carte{width:100%;max-width:520px;display:grid;gap:28px}
.logo{width:220px;height:auto}
h1{font-family:'Big Shoulders Display','Arial Narrow',Impact,sans-serif;font-weight:900;text-transform:uppercase;font-size:clamp(40px,8vw,64px);line-height:.9;margin:0}
p{margin:0;color:#C9CFD6;max-width:34em}
form{display:grid;gap:12px}
label{font-size:13px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#AEB5BE}
.ligne{display:flex;gap:10px;flex-wrap:wrap}
input{flex:1 1 200px;font:inherit;font-size:18px;padding:14px 16px;background:transparent;border:2px solid rgba(244,245,242,.4);color:#F4F5F2;letter-spacing:.08em}
input:focus{outline:none;border-color:#FFD21F;box-shadow:0 0 0 3px #15181D,0 0 0 6px #FFD21F}
button{font-family:'Big Shoulders Display','Arial Narrow',Impact,sans-serif;font-weight:900;text-transform:uppercase;font-size:22px;letter-spacing:.03em;padding:14px 22px 12px;background:#FFD21F;color:#15181D;border:2px solid #FFD21F;cursor:pointer}
button:hover{background:#ffdc4d}
.erreur{color:#FFD21F;font-weight:600}
.jaune{position:fixed;right:-10vw;bottom:-10vh;width:60vw;height:60vh;background:#FFD21F;border-radius:60% 40% 0 0 / 100% 100% 0 0;z-index:-1;opacity:.95}
@media (max-width:700px){.jaune{width:90vw;height:30vh}}
</style>
</head>
<body>
<p class="bandeau">Projet en construction · V1, décembre 2026 · Document confidentiel</p>
<main>
<div class="carte">
<img class="logo" src="/logo/school-run-jaune-blanc.png" width="900" height="549" alt="School Run">
<h1>Le cross lycéen, réinventé.</h1>
<p>Ce site est un document de travail, réservé à l’équipe et à ses invités.</p>
<form method="post" action="/__acces">
<input type="hidden" name="retour" value="${retour.replace(/"/g, '&quot;')}">
<label for="code">Code d’accès</label>
<div class="ligne">
<input id="code" name="code" type="password" autocomplete="current-password" autofocus required inputmode="text">
<button type="submit">Entrer</button>
</div>
${erreur ? '<p class="erreur">Ce code n’ouvre pas la porte. Vérifiez-le, ou demandez-le à Guillaume.</p>' : ''}
</form>
</div>
</main>
<div class="jaune" aria-hidden="true"></div>
</body>
</html>`;
  return new Response(html, {
    status: erreur ? 401 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...ENTETES_COMMUNES },
  });
}

export const LIBRES = ['/logo/school-run-jaune-blanc.png', '/logo/favicon.svg', '/fonts/big-shoulders-display.woff2', '/fonts/schibsted-grotesk.woff2', '/img/partage.jpg', '/robots.txt'];


/** Décide pour une requête : null = laisser passer, sinon la réponse à renvoyer (page du code, redirection, 401). */
export async function porte(request: Request, code: string | undefined): Promise<Response | null> {
  const url = new URL(request.url);
  if (!code) return null; // sans variable : le site s'ouvre (développement local)

  if (url.pathname === '/__acces' && request.method === 'POST') {
    const form = await request.formData();
    const saisi = String(form.get('code') || '').trim();
    let retour = String(form.get('retour') || '/');
    if (!retour.startsWith('/') || retour.startsWith('//')) retour = '/';
    if (memeTexte(saisi, code)) {
      const sel = crypto.randomUUID();
      const valeur = `${sel}.${await signature(code, sel)}`;
      return new Response(null, {
        status: 303,
        headers: {
          Location: retour,
          'Set-Cookie': `${COOKIE}=${encodeURIComponent(valeur)}; Max-Age=${DUREE}; Path=/; HttpOnly; Secure; SameSite=Lax`,
          ...ENTETES_COMMUNES,
        },
      });
    }
    return pageCode(true, retour, url.origin);
  }

  if (url.pathname === '/__sortie') {
    return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `${COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`, ...ENTETES_COMMUNES } });
  }

  const cookie = lireCookie(request);
  if (cookie) {
    const [sel, sig] = cookie.split('.');
    if (sel && sig && memeTexte(sig, await signature(code, sel))) return null;
  }

  if (LIBRES.includes(url.pathname)) return null;

  const accept = request.headers.get('Accept') || '';
  if (request.method === 'GET' && accept.includes('text/html')) return pageCode(false, url.pathname + url.search, url.origin);
  return new Response('Accès réservé', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...ENTETES_COMMUNES } });
}
