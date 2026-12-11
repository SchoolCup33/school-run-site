/** Code d'accès sur Vercel (Routing Middleware, moteur Node.js). La logique est dans acces/porte.ts.
 *  Renvoyer undefined laisse passer la requête vers le fichier statique ; les en-têtes
 *  de non-indexation sont ajoutés par vercel.json. */
import { porte } from './acces/porte.js';

export const config = { runtime: 'nodejs', matcher: ['/((?!_vercel/).*)'] };

/** Code utilisé en ligne tant que la variable ACCESS_CODE n'est pas définie dans Vercel.
 *  Pour le changer : modifier cette ligne et pousser, ou définir ACCESS_CODE dans Vercel. */
const CODE_PAR_DEFAUT = 'schoolrun2027';

export default async function middleware(request: Request): Promise<Response | undefined> {
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
    const code = env.ACCESS_CODE || CODE_PAR_DEFAUT;
    const refus = await porte(request, code);
    return refus ?? undefined;
  } catch (e) {
    // Diagnostic : affiche la cause plutôt qu'une page d'erreur Vercel muette.
    const err = e as Error;
    return new Response(`Erreur du contrôle d'accès : ${err?.message}\n\n${err?.stack ?? ''}`, {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}
