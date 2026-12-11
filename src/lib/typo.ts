/**
 * Typographie française appliquée à tous les textes du fichier de contenu :
 * espaces insécables avant « : ; ? ! » et à l'intérieur des guillemets,
 * espaces insécables dans les nombres (« 25 000 », « 5 km », « 44 % »),
 * apostrophes typographiques.
 * On écrit le contenu avec des espaces normales ; cette fonction fait le reste.
 */
const FINE = ' '; // espace fine insécable
const NBSP = ' '; // espace insécable

export function typo(s: string): string {
  return s
    .replace(/'/g, '’')
    .replace(/ ([:;?!])/g, `${FINE}$1`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/ »/g, `${NBSP}»`)
    .replace(/(\d) (?=\d{3}\b)/g, `$1${NBSP}`)
    .replace(/(\d) (%|km|h|min|villes?|lycées?|coureurs?|points?|finishers?|joueuses|lycéens?|millions?|courses?|m\b|px)/g, `$1${NBSP}$2`)
    .replace(/(\d)(er|e|re)\b/g, '$1$2')
    .replace(/(\b[A-Z][a-zé]*\.?) (\d{4})\b/g, `$1${NBSP}$2`);
}

/** Applique `typo` à toutes les chaînes d'un objet, récursivement. */
export function typoDeep<T>(v: T): T {
  if (typeof v === 'string') return typo(v) as unknown as T;
  if (Array.isArray(v)) return v.map(typoDeep) as unknown as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) out[k] = typoDeep(val);
    return out as T;
  }
  return v;
}
