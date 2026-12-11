# Plan de design — site privé School Run

Ce plan répond à une question : à quoi ressemble la page quand elle *est* le parcours d'un super cross inter-lycées de 5 km ? Tout ce qui pourrait servir à un autre événement a été enlevé.

## Ce qui rend ce site School Run, et rien d'autre

- **La page est le parcours.** Une ligne jaune part du haut (km 0, le sas) et arrive en bas (km 5, l'arche d'arrivée). Elle se trace au défilement. Une petite borne kilométrique fixe, en bas à gauche, dit où on en est (« KM 2,4 »). Quand on atteint les choix ouverts, la ligne se divise en bifurcations, comme un tracé qu'on n'a pas encore choisi.
- **Le dossard est l'unité de base.** Étiquettes, repères chiffrés, cartes des choix, récapitulatif final : tout est un dossard (bande de couleur en haut, quatre trous d'épingle, numéro en très gras). Pas de carte arrondie générique.
- **La signalétique de course.** Titres en capitales très grasses (Big Shoulders 900), bornes « KM », marquage au sol (damier d'arrivée, flèches peintes), barrières. Le jaune signal est une peinture, jamais un dégradé.
- **Le statut comme code graphique de la maquette.** « Acquis » = plein, net, encre sur jaune. « En réflexion » = contour en pointillés, le même que les emplacements « PARTENAIRE » encore vides sur l'arche de la maquette. « À venir » = contour fin, texte gris.
- **Les grands aplats encre et jaune séparés par une courbe**, repris du film, pour les deux transitions majeures de la page (entrée dans « Pourquoi » et entrée dans « Arrivée »).
- **Les images sont des vues de la maquette** : ville blanche, arbres d'automne à facettes, peloton coloré. Les trois illustrations du lieu sont rendues en Three.js dans ce même langage, au même angle, même lumière.

## Palette (variables CSS)

| Nom | Valeur | Rôle |
|---|---|---|
| `--encre` | `#15181D` | fond sombre, texte sur clair |
| `--asphalte` | `#24282F` | fonds secondaires sombres, dossard « À venir » |
| `--jaune` | `#FFD21F` | ligne du parcours, fonds d'étiquette (texte encre), traits sur fond sombre. **Jamais de texte jaune sur blanc.** |
| `--peinture` | `#F4F5F2` | fond clair, texte sur sombre |
| `--ciel` | `#E6EAEE` | fonds clairs secondaires, séparateurs |
| `--automne-1…5` | `#C8562B #D9822B #A63D2F #D9A441 #8A9A4B` | arbres, accents de la frise d'automne |
| `--lycee-1…8` | `#17A865 #E5383B #FF7A1A #12B5C6 #2F5BEA #8E5BEF #F0569D #1F2A5C` | bandes de dossard, coureurs 3D |

Contrastes vérifiés : encre sur jaune 12,6:1 ; peinture sur encre 15,9:1 ; encre sur peinture 15,9:1.

## Typographie

- **Big Shoulders Display** (variable, servie en `woff2`), 800–900, capitales par CSS (`text-transform: uppercase`), interlignage 0,9, `letter-spacing: 0.005em`.
- **Schibsted Grotesk** (variable), 400 texte, 600 étiquettes, 700 chiffres secondaires.
- Échelle fluide (`clamp`) :
  - `--t-depart` : 96 → 200 px (titre du premier écran et phrase d'arrivée)
  - `--t-1` : 56 → 112 px (titres de section)
  - `--t-2` : 36 → 64 px (sous-titres, chiffres)
  - `--t-chiffre` : 80 → 176 px (les quatre chiffres du running, les points)
  - `--t-corps` : 17 → 20 px, interlignage 1,5, mesure 34 em maximum
  - `--t-petit` : 13 → 14 px (sources, étiquettes, bornes)
- Typographie française : espaces insécables avant `: ; ? !` et dans les nombres (`25 000`), guillemets « », apostrophes ’. Tout est dans le fichier de contenu, pas dans les composants.

## Grille et rythme

- Largeur de lecture 1 280 px max pour le texte, pleine largeur pour les images et les aplats.
- 12 colonnes sur ordinateur, gouttière 24 px ; 1 colonne sous 720 px avec marges 20 px.
- La ligne du parcours occupe une colonne fixe à gauche (72 px) sur ordinateur ; sur mobile elle passe à 20 px du bord gauche, derrière le texte, plus fine.
- Espacement vertical en unités de 8 px ; sections espacées de 160 px (ordinateur) / 96 px (mobile).
- Chaque section est un `<section>` avec un ancrage « km » : Départ (km 0), Film, Pourquoi (km 1), Running, Format (km 2), Barème, Bifurcations (km 3), Journée, Année, Feuille de route (km 4), Métier, Qui, Arrivée (km 5).

## Sections (13)

1. Départ — boucle vidéo muette, logo grand, trois dossards, boutons.
2. Le film — affiche + lecture au clic, légende de contexte.
3. Pourquoi — aplat encre/jaune, le cross du lycée, le constat School Cup, deux chiffres face à face.
4. Le running gagne leur génération — quatre bornes chiffrées.
5. Le format — douze points « Acquis » en grille de dossards.
6. Deux podiums — le podium individuel (filles, garçons) et le podium des lycées, dessinés en SVG.
7. Les bifurcations — la ligne se divise ; cinq choix, trois maquettes 3D.
8. La journée — frise horizontale défilante, comme le parcours vu de côté.
9. Toute l'année — frise septembre → juin, trois blocs.
10. Feuille de route 2027 — quatre étapes, format borne kilométrique.
11. Ce qu'on sait faire, ce qu'on cherche — deux colonnes, dossards « Acquis » / « En réflexion ».
12. Qui porte le projet — logo School Cup monochrome, image du stade.
13. Arrivée — aplat jaune/encre, la phrase, le dossard du visiteur, e-mail, sources, mentions.

## Illustrations

- Images existantes de la maquette (`couv`, `depart`, `foule`, `sas`, `bibs`, `course`, `objectif`, `automne`, `stade`, `arrivee`) converties en WebP à 1 600 et 800 px.
- Trois scènes Three.js (centre-ville, grand parc, centre d'entraînement) : même caméra (trois quarts, 38° de champ, hauteur 70 m), même lumière (soleil chaud à gauche, ciel `#E6EAEE`, brouillard clair), mêmes matériaux que `maquette-3d-world.js` (Lambert, immeubles blancs à toits zinc, arbres icosaèdres, arche jaune, ruban jaune, coureurs instanciés). Rendues en WebP 1 600 px pour le repli ; scène vivante (rotation lente, coureurs qui avancent) sur ordinateur avec WebGL et sans « réduire les animations ».
- Barème, bornes, bifurcations : SVG dessinés à la main dans les composants, couleurs de la palette.
- Pas de photo, pas d'icône de bibliothèque, pas de personne générée.

## Choix techniques

- **Astro 5 + TypeScript**, CSS écrit à la main (variables, aucune bibliothèque), **GSAP + ScrollTrigger** pour la ligne, **Three.js** chargé dynamiquement à l'approche des maquettes. Recommandation suivie : rien de mieux pour un site statique d'une page avec de l'interaction ciblée.
- Un seul fichier de contenu : `src/content/site.ts`.
- Cloudflare Pages : `functions/_middleware.ts` pour le code d'accès (cookie signé 30 jours, `ACCESS_CODE` en variable), `_headers` pour `X-Robots-Tag`, `public/robots.txt` qui interdit tout.
- Aucune requête externe : polices, vidéo, scripts, tout est servi par le site.
