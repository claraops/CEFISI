export type ApproachValue = {
  id: 'fundamentals' | 'simplicity' | 'human'
  title: string
  description: string
}

export const approachIntro =
  'Les méthodes agiles sont au cœur de nos formations. Elles mettent au centre la valeur produite, ainsi que la compétence et la motivation des équipes.'

export const approachMethod = {
  title: 'Des méthodes agiles dès le premier jour',
  paragraphs: [
    'Les formations sont elles-mêmes des projets agiles, dont chaque étape produit une compétence directement utilisable.',
    'Les participants changent régulièrement de groupe, écrivent les tests avant le code et produisent, par incréments, des réalisations qui fonctionnent, avec les technologies d’entreprise modernes : tests unitaires, gestion de version, outils collaboratifs.',
  ],
  steps: [
    { title: 'Besoin', description: 'Comprendre le contexte et la valeur attendue.' },
    { title: 'Incrément', description: 'Produire une réalisation qui fonctionne.' },
    { title: 'Retour', description: 'Tester, mesurer et ajuster avec l’équipe.' },
    { title: 'Livraison', description: 'Mettre en pratique en situation professionnelle.' },
  ],
}

export const approachValues: ApproachValue[] = [
  {
    id: 'fundamentals',
    title: 'Asseoir des fondamentaux solides',
    description:
      'Les technologies évoluent rapidement. Pour que les compétences soient pérennes, nous les construisons sur les fondamentaux, et les mettons en pratique immédiatement sur des projets qui s’étoffent progressivement.',
  },
  {
    id: 'simplicity',
    title: "Viser l'essentiel et la simplicité",
    description:
      'Une application simple à utiliser fait gagner temps et fiabilité. Faire simple est très difficile : nous mettons en relief l’essentiel et travaillons par priorités.',
  },
  {
    id: 'human',
    title: "Être attentif à l'humain",
    description:
      'Nous cultivons le plaisir d’apprendre, de découvrir et de contribuer à une création collective, avec un grand sens du professionnalisme : respect des engagements, intégrité.',
  },
]

export const approachCta = {
  title: 'Découvrez nos formations et leurs financements.',
  description:
    'Parcourez le catalogue, comparez les parcours et identifiez la formation qui correspond à votre projet professionnel.',
}
