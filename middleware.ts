/** Code d'accès sur Vercel (Edge Middleware). La logique est dans acces/porte.ts.
 *  Renvoyer undefined laisse passer la requête vers le fichier statique ; les en-têtes
 *  de non-indexation sont ajoutés par vercel.json. */
import { porte } from './acces/porte';

export const config = { matcher: ['/((?!_vercel/).*)'] };

export default async function middleware(request: Request): Promise<Response | undefined> {
  const refus = await porte(request, process.env.ACCESS_CODE);
  return refus ?? undefined;
}
