# Site privé School Run

Le site de présentation privé du projet School Run : une seule page, partagée par lien, protégée par un code d'accès, non indexée.

## Modifier un texte ou un chiffre

Tout le contenu est dans **un seul fichier** : `src/content/site.ts`.

- Cherchez la phrase à corriger, modifiez-la, enregistrez.
- Écrivez normalement (« 25 000 », « Pourquoi ? ») : les espaces insécables et les apostrophes typographiques sont ajoutées automatiquement.
- Les chiffres des sections (running, feuille de route, School Cup) sont au même endroit.

## Passer un choix à « acquis »

Dans `src/content/site.ts`, section `bifurcations` (affichée sur le site dans « Le format », partie « En discussion »), chaque choix a un `statut` et un `retenu` :

```ts
{
  id: 'lieu',
  question: 'Où court-on ?',
  statut: 'reflexion',      // ← passez à 'acquis'
  // retenu: 'parc',        // ← indiquez l'identifiant de l'option retenue
  options: [ { id: 'centre', … }, { id: 'parc', … }, { id: 'club', … } ],
}
```

Deux lignes à changer :

```ts
  statut: 'acquis',
  retenu: 'parc',
```

Pour un choix à réponses multiples (le rôle des clubs), `retenu` peut être une liste : `retenu: ['couleurs', 'joueurs']`.

Le site met alors l'option retenue en avant avec l'étiquette « Proposé » (le texte de cette étiquette se change dans `statuts.acquis`, en haut du fichier de contenu), et replie les autres dans un volet « Les autres options étudiées ».

## Lancer le site sur votre ordinateur

Il faut [Node.js](https://nodejs.org) (version 20 ou plus). Puis, dans le dossier du site :

```bash
npm install
```

```bash
npm run dev
```

Le site s'ouvre sur `http://localhost:4321`. En local, il n'y a pas de code d'accès.

Pour fabriquer la version à mettre en ligne (dossier `dist/`) :

```bash
npm run build
```

Pour tester le code d'accès en local, créez un fichier `.dev.vars` à partir de `.dev.vars.exemple`, puis :

```bash
npx wrangler pages dev dist
```

## Mettre en ligne (Cloudflare Pages)

1. Créez un projet Pages relié au dépôt (privé) ou envoyez le dossier `dist/` avec `npx wrangler pages deploy dist`.
2. Commande de build : `npm run build`. Dossier de sortie : `dist`.
3. Dans les réglages du projet, **Variables d'environnement**, ajoutez `ACCESS_CODE` avec le code souhaité (production et aperçu).
4. Le dossier `functions/` (le code d'accès) et le fichier `public/_headers` (en-tête `X-Robots-Tag`) sont pris en compte automatiquement.

Sans la variable `ACCESS_CODE`, le site est ouvert : pensez-y avant de partager le lien.

### Changer le code d'accès

Changez la valeur de `ACCESS_CODE` dans Cloudflare Pages et redéployez. Les cookies des visiteurs sont signés avec le code : les anciens cookies ne marchent plus, tout le monde doit ressaisir le nouveau code. Le cookie dure 30 jours. Un visiteur peut se déconnecter en ouvrant `/__sortie`.

### Taille des fichiers

Cloudflare Pages accepte 25 Mo par fichier. Le film fait 19,6 Mo ; la boucle du premier écran 1,2 Mo. Si vous remplacez le film, restez sous 25 Mo.

## Les trois maquettes du lieu

Les images `public/img/lieu-*.webp` sont rendues depuis les scènes Three.js de `src/scripts/maquettes.ts`. Pour les régénérer après une modification des scènes, lancez le serveur de développement puis :

```bash
node scripts/capturer-maquettes.mjs
```

Sur ordinateur, quand WebGL est disponible et que l'utilisateur n'a pas demandé moins d'animations, la scène vivante remplace l'image.

## Vérifier le site

Captures de chaque section en 1440 × 900, 1280 × 720 et 390 × 844 (dans `captures/`) :

```bash
node scripts/captures.mjs
```

## Où sont les choses

| Quoi | Où |
|---|---|
| Tous les textes et chiffres | `src/content/site.ts` |
| Les sections (une par fichier) | `src/components/` |
| Les styles | `src/styles/global.css` et dans chaque composant |
| La ligne du parcours | `src/scripts/parcours.ts` |
| Les maquettes 3D | `src/scripts/maquettes.ts` |
| Le code d'accès | `functions/_middleware.ts` |
| Les images, polices, vidéos | `public/` |

## Mode présentation

Touche **P** pour l'activer : flèches, barre d'espace et Page suivante passent d'une section à l'autre. Ajouter `?presentation=1` à l'adresse l'active au chargement. Les flèches gauche et droite marchent toujours, même hors mode présentation.

## Mettre en ligne sur Vercel (méthode utilisée pour les autres sites)

1. Le dépôt GitHub privé `SchoolCup33/school-run-site` est relié à un projet Vercel (Vercel → Add New → Project → importer ce dépôt). Vercel détecte Astro tout seul.
2. Dans Vercel → Settings → Environment Variables, ajoutez `ACCESS_CODE` avec le code d'accès voulu, puis redéployez. Sans cette variable, le site s'ouvre sans code.
3. Chaque `git push` sur `main` redéploie le site. L'auteur des commits doit correspondre à un compte GitHub, sinon Vercel refuse (« Deployment was blocked »). Les commits sont signés `Claude <noreply@anthropic.com>`, que Vercel accepte.
4. Pour changer le code : modifiez `ACCESS_CODE` dans Vercel et redéployez. Les anciens cookies deviennent invalides.
5. Le fichier `middleware.ts` (Vercel) et `functions/_middleware.ts` (Cloudflare Pages) partagent la même logique, dans `acces/porte.ts`.
