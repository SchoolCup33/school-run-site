/// <reference types="@cloudflare/workers-types" />
/** Code d'accès sur Cloudflare Pages. La logique est dans acces/porte.ts. */
import { porte, ENTETES_COMMUNES } from '../acces/porte.js';

interface Env { ACCESS_CODE?: string }

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const refus = await porte(request, env.ACCESS_CODE);
  if (refus) return refus;
  const suite = await next();
  const res = new Response(suite.body, suite);
  for (const [k, v] of Object.entries(ENTETES_COMMUNES)) if (k !== 'Cache-Control') res.headers.set(k, v);
  return res;
};
