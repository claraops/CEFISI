export type FormationStatus = 'open' | 'soon'

export type FormationBlock = {
  id: string
  title: string
  description: string
}

export type Formation = {
  slug: string
  title: string
  shortTitle: string
  tagline: string
  description: string
  level: string
  levelBadge: string
  duration: string
  durationBadge: string
  nextSession: string
  nextSessionShort: string
  price: string
  funding: string
  status: FormationStatus
  statusLabel: string
  objectives: string[]
  targetAudience: string[]
  prerequisites: string[]
  blocks: FormationBlock[]
  outcomes: string[]
  evaluation: string[]
  certification: string
}

export const formations: Formation[] = [
  {
    slug: 'moa-si',
    title: "Spécialiste en maîtrise d'ouvrage des systèmes d'information (MOA SI)",
    shortTitle: 'MOA en SI',
    tagline:
      'Pilotez des projets SI en veillant à la valeur apportée : analyse du besoin, recette, conduite de projet, transformation numérique.',
    description:
      "L'informatique d'entreprise ne se limite pas au développement : elle consiste d'abord à comprendre les besoins métier, à cadrer les projets et à garantir que les solutions livrées apportent de la valeur. La formation MOA SI prépare à ce rôle charnière entre les métiers, la DSI et les prestataires.",
    level: 'RNCP 7, équivalent bac+5',
    levelBadge: 'RNCP 7',
    duration: '750 heures sur une année (3 mois en centre + 6 mois en entreprise)',
    durationBadge: '750 h',
    nextSession: '26 octobre 2026',
    nextSessionShort: '26/10/2026',
    price: '8 850 € HT (10 620 € TTC)',
    funding: 'CPF, France Travail, Conseil régional, Transitions Pro, OPCO',
    status: 'open',
    statusLabel: 'Rentrée ouverte',
    objectives: [
      'Acquérir et formaliser la connaissance métier',
      'Cadrer le besoin ou le projet',
      'Recueillir et formaliser les besoins du client',
      "Collaborer avec la maîtrise d'œuvre sur la conception d'applications et l'urbanisation du SI",
      "Accompagner la transformation numérique de l'entreprise",
    ],
    targetAudience: [
      'Professionnels en reconversion vers les fonctions de maîtrise d’ouvrage',
      'Chefs de projet, consultants ou analystes métier souhaitant faire évoluer leurs pratiques',
      'Salariés d’entreprises engagées dans une transformation numérique',
    ],
    prerequisites: [
      'Niveau bac+3 ou équivalent, ou expérience professionnelle significative',
      'Aisance rédactionnelle et goût pour l’analyse',
      'Connaissance du fonctionnement d’une entreprise',
    ],
    blocks: [
      {
        id: 'besoin-metier',
        title: 'Recueillir et analyser le besoin métier',
        description:
          'Conduire des entretiens, modéliser les processus et formaliser un besoin compréhensible par les métiers comme par la DSI.',
      },
      {
        id: 'maitrise-oeuvre',
        title: "Collaborer avec la maîtrise d'œuvre",
        description:
          "Traduire les besoins en spécifications, suivre la conception des applications et contribuer à l'urbanisation du système d'information.",
      },
      {
        id: 'recette',
        title: 'Recetter une application informatique',
        description:
          'Définir les scénarios de test, organiser la recette fonctionnelle et valider la conformité des livrables.',
      },
      {
        id: 'pilotage-projet',
        title: 'Conduire un projet informatique',
        description:
          'Planifier, animer les instances, suivre le budget et les risques, et piloter la relation avec les prestataires.',
      },
      {
        id: 'transformation',
        title: 'Accompagner la transformation numérique',
        description:
          "Cartographier les usages, conduire le changement et mesurer la valeur créée pour l'entreprise.",
      },
    ],
    outcomes: [
      'Consultant(e) MOA',
      'Chef(fe) de projet SI',
      'Business analyst',
      'Product owner',
      'Responsable de la transformation numérique',
    ],
    evaluation: [
      'Études de cas et mises en situation professionnelle',
      'Projets menés en équipe et soutenances devant un jury de professionnels',
      'Évaluation continue tout au long du parcours',
      'Certification finale par bloc de compétences',
    ],
    certification: 'Titre professionnel de niveau 7 (bac+5), enregistré au RNCP.',
  },
  {
    slug: 'cda',
    title: "Concepteur développeur d'applications (CDA)",
    shortTitle: "Concepteur développeur d'applications",
    tagline:
      "Développez des applications d'entreprise en Java, en équipe, avec les méthodes agiles.",
    description:
      'La formation Concepteur développeur d’applications prépare aux métiers du développement full-stack. Les participants apprennent à concevoir, développer, tester et maintenir des applications d’entreprise en Java, au sein d’équipes organisées avec les méthodes agiles.',
    level: 'RNCP 6, équivalent bac+4',
    levelBadge: 'RNCP 6',
    duration: '3 mois en centre + 6 mois en entreprise',
    durationBadge: '3 + 6 mois',
    nextSession: '7 novembre 2026',
    nextSessionShort: '07/11/2026',
    price: 'Sur demande',
    funding: 'CPF, France Travail, Conseil régional, Transitions Pro, OPCO',
    status: 'open',
    statusLabel: 'Rentrée ouverte',
    objectives: [
      'Concevoir une application à partir d’un cahier des charges',
      'Développer des interfaces web et des services back-end',
      'Concevoir et exploiter une base de données relationnelle',
      'Tester, versionner et documenter le code',
      'Travailler en équipe avec les méthodes agiles',
    ],
    targetAudience: [
      'Personnes en reconversion vers le développement informatique',
      'Développeurs débutants souhaitant professionnaliser leurs pratiques',
      'Professionnels du numérique voulant consolider leurs compétences techniques',
    ],
    prerequisites: [
      'Niveau bac ou équivalent',
      'Logique et goût pour la résolution de problèmes',
      'Une première expérience de programmation est un plus',
    ],
    blocks: [
      {
        id: 'developper',
        title: 'Développer une application informatique',
        description:
          'Acquérir les bases de la programmation, de l’algorithmique et de la conception orientée objet.',
      },
      {
        id: 'web-donnees',
        title: 'Applications web et bases de données',
        description:
          'Développer des applications web en Java, concevoir des bases de données et exposer des services.',
      },
      {
        id: 'projet',
        title: 'Projet de synthèse',
        description:
          'Consolider les compétences en équipe sur un projet complet, de la conception à la livraison.',
      },
      {
        id: 'stage',
        title: 'Stage en entreprise',
        description:
          'Mettre les compétences en pratique en entreprise et préparer la certification.',
      },
    ],
    outcomes: [
      'Développeur(se) full-stack',
      'Développeur(se) Java',
      'Ingénieur(e) logiciel',
      'Chef(fe) de projet technique',
    ],
    evaluation: [
      'Projets individuels et collectifs évalués en continu',
      'Revues de code et démonstrations techniques',
      'Soutenance du projet de synthèse devant un jury',
      'Certification finale par bloc de compétences',
    ],
    certification: 'Titre professionnel de niveau 6 (bac+4), enregistré au RNCP.',
  },
  {
    slug: 'no-code',
    title: "Concepteur développeur d'applications No Code",
    shortTitle: "Concepteur développeur d'applications No Code",
    tagline:
      'Concevez et livrez des applications avec des outils No Code, dans une démarche agile.',
    description:
      'Le parcours No Code forme des concepteurs d’applications capables de livrer rapidement des solutions métier sans écrire de code. Il combine compréhension du besoin, conception d’interfaces, automatisation et mise en production.',
    level: 'RNCP 6, équivalent bac+4',
    levelBadge: 'RNCP 6',
    duration: '3 mois en centre + 6 mois en entreprise',
    durationBadge: '3 + 6 mois',
    nextSession: '7 novembre 2026',
    nextSessionShort: '07/11/2026',
    price: 'Sur demande',
    funding: 'CPF, France Travail, Conseil régional, Transitions Pro, OPCO',
    status: 'open',
    statusLabel: 'Rentrée ouverte',
    objectives: [
      'Comprendre et formaliser un besoin métier',
      'Concevoir une application avec des outils No Code',
      'Automatiser des processus et connecter des services',
      'Tester et mettre en production une application',
      'Piloter un projet numérique de bout en bout',
    ],
    targetAudience: [
      'Personnes en reconversion vers les métiers du numérique',
      'Profils métier souhaitant créer leurs propres outils',
      'Chefs de projet ou consultants voulant accélérer la livraison',
    ],
    prerequisites: [
      'Niveau bac ou équivalent',
      'Aisance avec les outils numériques',
      'Rigueur et sens de l’organisation',
    ],
    blocks: [
      {
        id: 'fondamentaux',
        title: 'Fondamentaux du No Code',
        description:
          'Découvrir les plateformes, les logiques de données et les bonnes pratiques de conception.',
      },
      {
        id: 'application-metier',
        title: 'Concevoir une application métier',
        description:
          'Modéliser les données, construire les écrans et définir les parcours utilisateurs.',
      },
      {
        id: 'automatisation',
        title: 'Automatiser et intégrer',
        description: 'Connecter des services, automatiser des tâches et sécuriser les accès.',
      },
      {
        id: 'mise-en-production',
        title: 'Projet et mise en production',
        description: 'Livrer une application fonctionnelle, la tester et préparer son déploiement.',
      },
    ],
    outcomes: [
      "Concepteur(trice) d'applications No Code",
      'Chef(fe) de projet digital',
      'Product builder',
      'Automaticien(ne) métier',
    ],
    evaluation: [
      'Mises en situation sur des cas métier réels',
      'Projets d’application évalués en continu',
      'Soutenance devant un jury de professionnels',
      'Certification finale par bloc de compétences',
    ],
    certification: 'Titre professionnel de niveau 6 (bac+4), enregistré au RNCP.',
  },
  {
    slug: 'blockchain',
    title: 'Chef de projet de solutions Blockchain',
    shortTitle: 'Chef de projet blockchain',
    tagline:
      "Pilotez des projets de solutions Blockchain. Formation à venir, contactez-nous pour plus d'informations.",
    description:
      'La formation Chef de projet de solutions Blockchain est en cours de conception. Elle préparera à cadrer des cas d’usage, à comprendre les mécanismes de la blockchain et à piloter des projets dans un environnement réglementé.',
    level: 'Niveau à confirmer',
    levelBadge: 'Bientôt',
    duration: 'Parcours en préparation',
    durationBadge: 'À venir',
    nextSession: 'Prochainement',
    nextSessionShort: 'Prochainement',
    price: 'À définir',
    funding: 'Nous contacter pour connaître les modalités',
    status: 'soon',
    statusLabel: 'Bientôt disponible',
    objectives: [
      'Comprendre les fondamentaux de la blockchain',
      'Identifier les cas d’usage pertinents pour l’entreprise',
      'Cadrer un projet et sa gouvernance',
      'Prendre en compte les enjeux de sécurité et de conformité',
    ],
    targetAudience: [
      'Chefs de projet et consultants du numérique',
      'Professionnels de la finance ou de la conformité',
      'Entreprises souhaitant explorer un cas d’usage blockchain',
    ],
    prerequisites: [
      'Expérience professionnelle en gestion de projet',
      'Intérêt pour les technologies et les enjeux réglementaires',
      'Modalités d’admission en cours de définition',
    ],
    blocks: [
      {
        id: 'fondamentaux-blockchain',
        title: 'Fondamentaux de la blockchain',
        description:
          'Comprendre les mécanismes, les acteurs et les limites des différentes technologies.',
      },
      {
        id: 'cas-usage',
        title: 'Cadrage des cas d’usage',
        description: 'Évaluer la pertinence d’un projet blockchain et formaliser son périmètre.',
      },
      {
        id: 'gouvernance',
        title: 'Gouvernance et sécurité',
        description:
          'Organiser la gouvernance, gérer les risques et intégrer les exigences de conformité.',
      },
      {
        id: 'pilotage-blockchain',
        title: 'Pilotage de projet',
        description:
          'Conduire un projet blockchain avec les méthodes agiles et les bonnes pratiques du marché.',
      },
    ],
    outcomes: [
      'Chef(fe) de projet Blockchain',
      'Consultant(e) Web3',
      'Product owner spécialisé(e)',
      'Responsable innovation',
    ],
    evaluation: [
      'Modalités d’évaluation en cours de définition',
      'Études de cas et projets accompagnés par des professionnels',
    ],
    certification: 'Certification en cours de préparation.',
  },
]

export const formationLevels = ['Tous les niveaux', 'RNCP 7', 'RNCP 6', 'Bientôt'] as const

export function getFormation(slug: string | undefined): Formation | undefined {
  return formations.find((formation) => formation.slug === slug)
}
