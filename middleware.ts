/** Code d'accès sur Vercel (Edge Middleware). La logique est dans acces/porte.ts.
 *  Renvoyer undefined laisse passer la requête vers le fichier statique ; les en-têtes
 *  de non-indexation sont ajoutés par vercel.json. */
import { porte } from './acces/porte';

export const config = { matcher: ['/((?!_vercel/).*)'] };

/** Code utilisé en ligne tant que la variable ACCESS_CODE n'est pas définie dans Vercel.
 *  Pour le changer : modifier cette ligne et pousser, ou définir ACCESS_CODE dans Vercel. */
const CODE_PAR_DEFAUT = 'schoolrun2027';

export default async function middleware(request: Request): Promise<Response | undefined> {
  const code = process.env.ACCESS_CODE || (process.env.VERCEL ? CODE_PAR_DEFAUT : undefined);
  const refus = await porte(request, code);
  return refus ?? undefined;
}
