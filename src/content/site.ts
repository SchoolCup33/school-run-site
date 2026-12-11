/**
 * ============================================================
 *  LE FICHIER DE CONTENU DU SITE SCHOOL RUN
 * ============================================================
 *
 *  Tous les textes, les chiffres, les sources et les choix ouverts sont ici.
 *  Pour corriger une phrase ou un chiffre : modifiez-le ici, rien d'autre.
 *
 *  Pour passer un choix à « acquis » (étiquette affichée : « Proposé ») (voir aussi README.md) :
 *    1. dans `bifurcations`, trouvez le choix ;
 *    2. remplacez  statut: 'reflexion'  par  statut: 'acquis' ;
 *    3. mettez dans `retenu` l'identifiant de l'option retenue (ex. 'parc'),
 *       ou une liste d'identifiants pour un choix à réponses multiples.
 *  Le site met alors l'option retenue en avant avec l'étiquette « Acquis »
 *  et replie les autres.
 *
 *  Typographie : écrivez normalement (« 25 000 », « Pourquoi ? »). Les espaces
 *  insécables et les apostrophes typographiques sont ajoutées automatiquement.
 */

import { typoDeep } from '../lib/typo';

export type Statut = 'acquis' | 'reflexion' | 'avenir';

export interface Option {
  id: string;
  titre: string;
  texte: string;
  pour?: string;
  regarder?: string;
  /** Identifiant d'image dans /img (ex. 'lieu-centre') pour les choix illustrés. */
  image?: string;
}

export interface Bifurcation {
  id: string;
  numero: number;
  question: string;
  statut: Statut;
  /** Option(s) retenue(s) quand le statut est 'acquis'. */
  retenu?: string | string[];
  multiple?: boolean;
  intro?: string;
  invariant?: string;
  options: Option[];
  note?: string;
  illustre?: boolean;
  /** Pour « combien de coureurs » : deux vues du même sas. */
  jauges?: { id: string; valeur: number; legende: string }[];
}

const raw = {
  meta: {
    titre: 'School Run · Le cross lycéen, réinventé',
    description:
      'Projet School Run : le super cross inter-lycées. 5 km, 5 villes, automne 2027. Document de travail confidentiel.',
    imagePartage: '/img/partage.jpg',
    langue: 'fr',
  },

  bandeau: 'Projet en construction · V1, décembre 2026 · Document confidentiel',

  statuts: {
    acquis: 'Proposé',
    reflexion: 'En réflexion',
    avenir: 'À venir',
  },

  navigation: [
    { id: 'depart', km: 0, label: 'Départ' },
    { id: 'film', km: 0.3, label: 'Le film' },
    { id: 'pourquoi', km: 0.8, label: 'Pourquoi' },
    { id: 'running', km: 1.3, label: 'Le running' },
    { id: 'format', km: 1.8, label: 'Le format' },
    { id: 'bareme', km: 3, label: 'Les podiums' },
    { id: 'journee', km: 3.6, label: 'La journée' },
    { id: 'annee', km: 4, label: "L'année" },
    { id: 'feuille-de-route', km: 4.3, label: 'Feuille de route' },
    { id: 'metier', km: 4.6, label: 'Ce qu’on cherche' },
    { id: 'qui', km: 4.8, label: 'Qui' },
    { id: 'arrivee', km: 5, label: 'Arrivée' },
  ],

  acces: {
    titre: 'School Run',
    phrase: 'Ce site est un document de travail, réservé à l’équipe et à ses invités.',
    champ: 'Code d’accès',
    bouton: 'Entrer',
    erreur: 'Ce code n’ouvre pas la porte. Vérifiez-le, ou demandez-le à Guillaume.',
  },

  /* 1. Départ ------------------------------------------------------------ */
  depart: {
    surtitre: 'Le super cross inter-lycées',
    surtitreBis: '5 villes · automne 2027',
    titre: 'Le cross lycéen, réinventé.',
    sousTitre: 'Tous les lycées d’une ville s’affrontent sur la même course de 5 km. Chaque lycéen court avec son lycée sur le dossard.',
    lienProjet: 'Découvrir le projet',
    altImage: 'Vue de la maquette : le peloton des lycéens serpente entre les arbres d’automne.',
  },

  film: {
    titre: 'Le film',
    lecture: 'Lire le film',
    duree: '1 min 23',
    legende:
      'Ce film date de novembre 2026. Il montre School Run en centre-ville, dans son scénario le plus ambitieux : 25 000 lycéens au départ. Depuis, le lieu et la jauge sont redevenus des choix ouverts. Ils sont présentés plus bas.',
    lienBifurcations: 'Voir les choix ouverts',
    src: '/video/teaser-school-run.mp4',
    affiche: '/img/arrivee-1600.webp',
  },

  /* 3. Pourquoi ---------------------------------------------------------- */
  pourquoi: {
    surtitre: 'Le projet',
    titre: 'Tous les lycées de la ville, une seule course.',
    texte:
      'School Run est un super cross inter-lycées. Un samedi d’automne, tous les lycées de la ville prennent le départ d’une même course de 5 km, chacun avec son lycée sur le dossard. Chaque coureur rapporte des points à son lycée : un classement, un trophée par ville.',
    texte2: 'On a tous couru le cross du lycée. Imaginez-le avec tous les lycées de la ville.',
    constatTitre: 'D’où vient l’idée',
    constatPhrase: 'Des gradins aux baskets.',
    faceAFace: [
      {
        marque: 'School Cup',
        quand: 'Chaque printemps',
        texte: 'Le plus grand événement sportif lycéen de France : des lycées s’affrontent dans des stades de clubs professionnels, devant 10 000 lycéens en tribune.',
        chiffre: '24 à 32 lycées',
        legende: 'par ville, sur la pelouse. Les autres restent à la porte.',
        image: 'stade', alt: 'Le stade de la School Cup vu du ciel, tribunes pleines.',
      },
      {
        marque: 'School Run',
        quand: 'À l’automne, dès 2027',
        texte: 'Pas de limite, pas de sélection. À la School Cup, on encourage son lycée depuis la tribune. À School Run, on le porte sur soi.',
        chiffre: 'Tous les lycées',
        legende: 'de la ville au départ : 1 020 lycées et 678 000 lycéens dans les cinq territoires visés.',
        image: 'bibs', alt: 'Des dossards School Run avec la bande de couleur de chaque lycée.',
      },
    ],
    fin: 'Au printemps, les lycéens remplissent les stades. À l’automne, ils courent.',
  },

  running: {
    titre: 'Le running gagne leur génération.',
    chiffres: [
      { chiffre: '13,2', unite: 'millions', legende: 'de Français ont couru en 2025', source: 'Observatoire du Running 2026' },
      { chiffre: '13 320', unite: '', legende: 'courses en France en 2025, un record', source: 'Fédération française d’athlétisme' },
      { chiffre: '44', unite: '%', legende: 'des nouveaux coureurs ont moins de 24 ans', source: 'Observatoire du Running 2026' },
      { chiffre: '63', unite: '%', legende: 'des nouveaux coureurs sont des femmes', source: 'Observatoire du Running 2026' },
    ],
    enPlus: 'Et dans les tribunes de la School Cup, environ 60 % des lycéens sont des lycéennes.',
  },

  /* 5. Le format --------------------------------------------------------- */
  format: {
    surtitre: 'Le format',
    titre: 'Le socle, et les questions ouvertes.',
    acteTitre: 'Le socle',
    acteIntro: 'Douze points qu’on propose comme base de travail. Tout se discute, mais c’est de là qu’on part.',
    discussionTitre: 'Les questions ouvertes',
    points: [
      { titre: '5 km', texte: 'Une distance que tout le monde peut finir. On a le droit de marcher.' },
      { titre: 'Réservé aux lycéens', texte: 'Lycées publics et privés, généraux, technologiques et professionnels.' },
      { titre: 'Son lycée sur le dossard', texte: 'Son prénom, son numéro, la couleur de son lycée.' },
      { titre: 'Deux courses', texte: 'Les filles d’abord, puis les garçons. Quand les unes courent, les autres encouragent.' },
      { titre: 'Des sas de niveau', texte: 'Les plus rapides devant, les autres derrière. Tous les lycées mélangés.' },
      { titre: 'Deux classements', texte: 'Un classement individuel, avec un podium filles et un podium garçons. Et un classement des lycées.' },
      { titre: 'Un seul trophée par ville', texte: 'Il additionne les points des filles et des garçons. Pour gagner, un lycée a besoin des deux.' },
      { titre: 'Une médaille pour chaque finisher', texte: '' },
      { titre: 'Les supporters', texte: 'Entrée libre pour celles et ceux qui ne courent pas. Tifos, banderoles, couleurs du lycée.' },
      { titre: 'Le village', texte: 'Avant et après la course : stands des partenaires et des écoles du supérieur, animations, lycéens sur scène.' },
      { titre: 'Un samedi d’automne', texte: 'Après les vacances de la Toussaint, le samedi matin de préférence.' },
      { titre: 'Un événement indépendant', texte: 'En dehors du cadre scolaire et fédéral. Les lycéens s’inscrivent eux-mêmes.' },
    ],
    image: 'sas',
    imageAlt: 'Le sas de départ vu de derrière les coureurs, avant le départ.',
  },

  /* 6. Le dernier marque aussi ------------------------------------------- */
  bareme: {
    surtitre: 'Les classements',
    titre: 'Deux podiums.',
    texte:
      'Comme en Formule 1, il y a les pilotes et les écuries. À School Run, chaque coureur court pour lui, et pour son lycée.',
    individuel: {
      titre: 'Le podium individuel',
      texte: 'Les trois premières filles, les trois premiers garçons.',
      filles: 'Filles',
      garcons: 'Garçons',
    },
    lycees: {
      titre: 'Le podium des lycées',
      texte: 'Un seul classement, un seul trophée par ville. Les points des filles et ceux des garçons s’additionnent : pour gagner, un lycée a besoin des deux. Chaque finisher compte, le dernier aussi.',
      ensemble: 'Filles + garçons',
    },
    note: {
      statut: 'reflexion' as Statut,
      texte: 'Le barème de points et le nom des deux classements restent à écrire.',
    },
  },

  bifurcations: {
    surtitre: 'Les bifurcations',
    titre: 'Les choix encore ouverts.',
    intro:
      'Le parcours n’est pas encore tracé partout. Voici les choix qui restent ouverts, avec les options sur la table. Vos remarques sont bienvenues : guillaume@schoolcup.fr.',
    optionsTitre: 'Les options sur la table',
    plusieurs: 'Plusieurs options peuvent se cumuler.',
    retenu: 'Option retenue',
    autresOptions: 'Les autres options étudiées',
    choix: [
      {
        id: 'lieu',
        numero: 1,
        question: 'Où court-on ?',
        statut: 'reflexion',
        illustre: true,
        invariant: 'Quel que soit le lieu, on reste au cœur de la ville, et on en fait un vrai événement.',
        options: [
          {
            id: 'centre',
            titre: 'En plein centre-ville',
            texte: 'Les rues fermées, l’avenue aux lycéens.',
            pour: 'L’image la plus spectaculaire. Toute la ville voit passer la course.',
            regarder: 'Fermer des rues coûte plus cher à mesure que la jauge monte. Les autorisations sont les plus lourdes.',
            image: 'lieu-centre',
          },
          {
            id: 'parc',
            titre: 'Dans un grand parc de la ville',
            texte: 'L’esprit du cross, en pleine ville.',
            pour: 'Deux ou trois boucles : les supporters voient passer leur lycée plusieurs fois. Le village est sur place. La logistique est plus simple.',
            regarder: 'La jauge dépend du parc. En novembre, le terrain peut être gras : ça fait partie du cross.',
            image: 'lieu-parc',
          },
          {
            id: 'club',
            titre: 'Dans le centre d’entraînement d’un club pro',
            texte: 'Courir là où s’entraînent les pros.',
            pour: 'Des coulisses que personne ne voit d’habitude. Un site fermé, simple à sécuriser. Un club partenaire dès le départ.',
            regarder: 'Il faut un club partant. Tous les centres ne sont pas au cœur de la ville, ni taillés pour des milliers de coureurs.',
            image: 'lieu-club',
          },
        ],
      },
      {
        id: 'jauge',
        numero: 2,
        question: 'Combien de coureurs par ville ?',
        statut: 'reflexion',
        options: [
          {
            id: 'premium',
            titre: 'Premium',
            texte: 'Environ 1 500 coureurs par ville. Un dossard plus cher, une expérience très soignée, une course plus simple à autoriser.',
          },
          {
            id: 'massif',
            titre: 'Massif',
            texte: 'Jusqu’à 5 000 coureurs par ville, soit 25 000 sur cinq villes. Un dossard plus accessible, l’effet de foule.',
          },
        ],
        jauges: [
          { id: 'premium', valeur: 1500, legende: 'Le même sas, à 1 500 coureurs' },
          { id: 'massif', valeur: 5000, legende: 'Le même sas, à 5 000 coureurs' },
        ],
        note: 'On tranchera quand les deux scénarios auront été chiffrés avec un organisateur de courses.',
      },
      {
        id: 'pont',
        numero: 3,
        question: 'Un pont vers la School Cup ?',
        statut: 'reflexion',
        options: [
          {
            id: 'oui',
            titre: 'Oui',
            texte: 'Le lycée vainqueur gagne sa place à la School Cup du printemps. Un enjeu de plus, et une saison qui se tient.',
          },
          {
            id: 'non',
            titre: 'Non',
            texte: 'Deux événements indépendants. Chacun son histoire.',
          },
        ],
      },
      {
        id: 'clubs',
        numero: 4,
        question: 'Quel rôle pour les clubs pros de la ville ?',
        intro: 'Football ou rugby.',
        statut: 'reflexion',
        multiple: true,
        options: [
          { id: 'couleurs', titre: 'Son nom et ses couleurs sur la course de sa ville', texte: '' },
          { id: 'joueurs', titre: 'Ses joueuses et ses joueurs au départ, ou à la remise des médailles', texte: '' },
          { id: 'places', titre: 'Des places de match pour les lycées vainqueurs', texte: '' },
          { id: 'stade', titre: 'Le lycée vainqueur présenté au stade, un soir de match', texte: '' },
          { id: 'centre', titre: 'Son centre d’entraînement comme lieu de la course', texte: '' },
        ],
      },
      {
        id: 'defi',
        numero: 5,
        question: 'Un défi avant la course ?',
        intro:
          'Six à huit semaines avant le départ, un défi lycée contre lycée en kilomètres cumulés, porté par un partenaire. De quoi s’entraîner, et faire monter la rivalité avant le jour J.',
        statut: 'reflexion',
        options: [
          { id: 'oui', titre: 'Oui, dès la première édition', texte: '' },
          { id: 'plus-tard', titre: 'Plus tard', texte: '' },
          { id: 'non', titre: 'Non', texte: '' },
        ],
      },
    ] as Bifurcation[],
    aVenir: {
      statut: 'avenir' as Statut,
      titre: 'Les villes',
      texte: 'Cinq villes, parmi celles de la School Cup. La liste sera annoncée plus tard.',
    },
  },

  journee: {
    surtitre: 'La journée',
    titre: 'De l’inscription au podium.',
    etapes: [
      { moment: 'À la rentrée', picto: 'inscription', titre: 'L’inscription', texte: 'Les lycéens s’inscrivent eux-mêmes, en ligne, emmenés par les ambassadeurs de leur lycée.' },
      { moment: 'Avant la course', picto: 'dossard', titre: 'Le dossard', texte: 'À son prénom, aux couleurs de son lycée. Il se retire avec sa carte lycéenne ou un certificat de scolarité.' },
      { moment: 'Samedi matin', picto: 'village', titre: 'Le village', texte: 'Échauffement en musique, stands, photo avec son lycée.' },
      { moment: 'Premier départ', picto: 'filles', titre: 'La course des filles', texte: 'Les garçons sont au bord du parcours.' },
      { moment: 'Deuxième départ', picto: 'garcons', titre: 'La course des garçons', texte: 'Les filles viennent de finir. À elles d’encourager.' },
      { moment: 'L’arrivée', picto: 'medaille', titre: 'La médaille', texte: 'Médaille, ravitaillement, retour au village.' },
      { moment: 'Le podium', picto: 'trophee', titre: 'Le trophée', texte: 'Le classement des lycées tombe au village. Le trophée est remis devant tout le monde. Les résultats sont en ligne le jour même.' },
    ],
    image: 'arrivee',
    imageAlt: 'L’arche d’arrivée School Run, le chrono et les confettis.',
  },

  /* 9. Toute l'année ----------------------------------------------------- */
  annee: {
    surtitre: 'Toute l’année avec les lycéens',
    titre: 'Deux marques sœurs, un même public.',
    mois: ['Sept.', 'Oct.', 'Nov.', 'Déc.', 'Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin'],
    temps: [
      { saison: 'À la rentrée', titre: 'La campagne School Run', debut: 0, fin: 2, style: 'campagne' },
      { saison: 'À l’automne', titre: 'School Run', debut: 2, fin: 4, style: 'run' },
      { saison: 'En hiver', titre: 'La campagne de la School Cup', debut: 4, fin: 8, style: 'campagne' },
      { saison: 'Au printemps', titre: 'La School Cup, dans les stades', debut: 8, fin: 10, style: 'cup' },
    ],
    texte:
      'Aujourd’hui, on ne retrouve les lycéens qu’au printemps. Avec School Run, on est à leurs côtés dès la rentrée. Deux marques sœurs, un même public.',
  },

  /* 10. Feuille de route 2027 -------------------------------------------- */
  feuilleDeRoute: {
    surtitre: 'La feuille de route',
    titre: '2027, en quatre étapes.',
    etapes: [
      { quand: 'Janvier et février 2027', texte: 'Choix de l’organisateur de courses, après mise en concurrence.' },
      { quand: 'De mars à juin 2027', texte: 'Repérage des lieux, autorisations, partenaires. Recrutement des ambassadeurs School Run.' },
      { quand: 'Septembre 2027', texte: 'Lancement auprès des lycéens, dès la rentrée. Ouverture des inscriptions.' },
      { quand: 'De la mi-novembre à la mi-décembre 2027', texte: 'Les cinq courses, après les vacances de la Toussaint.' },
    ],
  },

  /* 11. Ce qu'on sait faire, ce qu'on cherche ---------------------------- */
  metier: {
    titre: 'Mobiliser des lycéens, c’est notre métier. Faire courir des milliers de personnes en sécurité, c’en est un autre.',
    apporteTitre: 'Ce qu’on apporte',
    apporte: [
      { titre: 'Le concept et la marque', texte: '' },
      { titre: 'Une communauté', texte: 'Des ambassadeurs dans plus de 150 lycées, 66 millions de vues en 2026.' },
      { titre: 'Les inscriptions', texte: '' },
      { titre: 'Les partenaires et les écoles du supérieur', texte: '' },
    ],
    chercheTitre: 'Ce qu’on cherche',
    cherche: [
      { titre: 'Un organisateur de courses, à 360°', texte: 'Parcours, autorisations, sécurité, secours, chronométrage, logistique du jour J, dans les cinq villes.' },
      { titre: 'Des partenaires', texte: 'Des marques qui veulent parler aux lycéens par le running. Et, pourquoi pas, un partenaire titre.' },
      { titre: 'Des territoires et des clubs', texte: 'Villes, métropoles, régions, clubs professionnels : celles et ceux qui veulent voir leurs lycéens courir chez eux.' },
    ],
  },

  /* 12. Qui porte le projet ---------------------------------------------- */
  qui: {
    surtitre: 'Qui porte le projet',
    titre: 'L’équipe de la School Cup.',
    texte:
      'School Run est porté par NSO, la société qui organise la School Cup, le plus grand événement sportif lycéen de France, dans des stades de clubs professionnels.',
    saisons: [
      { annee: '2026', valeur: '5 villes', legende: '152 lycées' },
      { annee: '2027', valeur: '10 villes', legende: 'objectif' },
    ],
    logoAlt: 'School Cup',
    image: 'stade',
    imageAlt: 'Le stade de la School Cup vu du ciel, tribunes pleines.',
  },

  /* 13. Arrivée ---------------------------------------------------------- */
  arrivee: {
    phrase: 'Automne 2027. Tous les lycées de la ville sur la même ligne de départ. On vous y attend.',
    contactTitre: 'Contact',
    contactNom: 'Guillaume Cazcarra',
    contactEmail: 'guillaume@schoolcup.fr',
    sourcesTitre: 'Sources',
    sources: [
      { sujet: 'Pratique du running et nouveaux coureurs', source: 'Observatoire du Running 2026, Union Sport & Cycle.' },
      { sujet: 'Nombre de courses en 2025', source: 'Fédération française d’athlétisme.' },
      {
        sujet: 'Lycées et lycéens par territoire',
        source: 'Ministère de l’Éducation nationale, rentrée 2025 (lycées généraux, technologiques et professionnels, publics et privés sous contrat).',
      },
      { sujet: 'School Cup', source: 'Bilan de la saison 2026 et objectifs 2027.' },
    ],
    mentions:
      'Document de travail, confidentiel. Projet en cours de conception : rien n’est contractuel. Les images sont des vues de la maquette 3D du projet.',
  },

  presentation: {
    aide: 'Mode présentation : flèches ou barre d’espace pour passer d’une section à l’autre. Touche P pour quitter.',
    bouton: 'Mode présentation',
  },
};

export const site = typoDeep(raw);
export type Site = typeof site;
