export type FaqItem = {
  id: string
  question: string
  answer: string
}

export const faqItems: FaqItem[] = [
  {
    id: 'prerequis',
    question: 'Quels sont les prérequis pour suivre une formation ?',
    answer:
      'Chaque parcours a ses propres prérequis. La formation MOA en SI s’adresse aux profils de niveau bac+3 ou aux professionnels ayant une expérience significative. Les parcours de développeur et No Code sont ouverts aux titulaires du bac. Un entretien permet de vérifier que la formation correspond à votre projet.',
  },
  {
    id: 'rythme',
    question: 'Comment se déroule une formation ?',
    answer:
      'La plupart des parcours se déroulent sur trois mois en centre, puis six mois en entreprise. Le rythme alterne ateliers, projets d’équipe et interventions de professionnels, avec un accompagnement individuel tout au long du parcours.',
  },
  {
    id: 'cpf',
    question: 'Les formations sont-elles éligibles au CPF ?',
    answer:
      'Oui, les formations certifiantes sont éligibles au CPF. Elles peuvent aussi être prises en charge par France Travail, le Conseil régional, Transitions Pro ou votre OPCO, en tout ou en partie. L’équipe vous aide à identifier le dispositif adapté à votre situation.',
  },
  {
    id: 'candidature',
    question: 'Comment candidater ?',
    answer:
      'Les candidatures se font en ligne depuis le site. Après réception du dossier, l’équipe vous contacte pour un entretien de motivation et d’orientation. Les places sont limitées : nous vous conseillons de candidater dès que votre projet est défini.',
  },
  {
    id: 'blocs',
    question: 'Peut-on suivre un seul bloc de compétences ?',
    answer:
      'Oui. Les parcours certifiants sont organisés en blocs de compétences et certains blocs peuvent être suivis indépendamment, selon votre projet professionnel et les prérequis associés. Contactez-nous pour construire un programme sur mesure.',
  },
  {
    id: 'employeur',
    question: 'Mon employeur peut-il financer ma formation ?',
    answer:
      'Oui, plusieurs dispositifs permettent à une entreprise de financer le parcours de ses salariés, notamment via son OPCO ou le plan de développement des compétences. Nous vous accompagnons dans le montage du dossier et la préparation de la demande.',
  },
]

export function getFaqItems(ids: string[]) {
  return ids
    .map((id) => faqItems.find((item) => item.id === id))
    .filter((item): item is FaqItem => Boolean(item))
}
