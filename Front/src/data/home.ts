import { assets } from '@/config/assets'
import { env } from '@/config/env'

export type NavigationItem = {
  label: string
  to: string
}

export type TrainingSession = {
  id: string
  date: string
  title: string
  badge: string
  summary: string
  highlights: string[]
  cta: {
    label: string
    to?: string
    href?: string
  }
}

export type KeyStat = {
  label: string
  value: string
  detail: string
}

export type TrainingModule = {
  id: string
  title: string
  duration: string
}

export type Partner = {
  name: string
  src: string
  width: number
  height: number
}

export type LabelLogo = {
  name: string
  src: string
  width: number
  height: number
}

export type FooterLink = {
  label: string
  href?: string
  to?: string
  external?: boolean
  disabled?: boolean
}

export type FooterColumn = {
  title: string
  links: FooterLink[]
}

export const navigation: NavigationItem[] = [
  { label: 'Accueil', to: '/' },
  { label: 'Formations', to: '/formations' },
  { label: 'Approche', to: '/approche' },
  { label: 'Équipe', to: '/equipe' },
  { label: 'Contact', to: '/contact' },
]

export const sessions: TrainingSession[] = [
  {
    id: 'moa-si',
    date: '26 octobre 2026',
    title: "Spécialiste en maîtrise d'ouvrage des systèmes d'information (MOA SI)",
    badge: 'RNCP 7 · équivalent bac+5',
    summary:
      "Un parcours pour piloter la relation entre les métiers et la DSI, cadrer les besoins et conduire des projets informatiques d'entreprise.",
    highlights: [
      'Cadrage et expression des besoins métiers',
      'Pilotage de projet et conduite du changement',
      'Relation métiers, DSI et prestataires',
    ],
    cta: { label: 'Voir la formation', to: '/formations/moa-si' },
  },
  {
    id: 'cda',
    date: '7 novembre 2026',
    title: "Concepteur Développeur d'Applications (CDA et CDA No Code)",
    badge: 'RNCP 6 · équivalent bac+4',
    summary:
      'Une formation orientée pratique pour concevoir, développer et maintenir des applications web, avec un parcours classique ou No Code.',
    highlights: [
      'Développement front-end et back-end',
      'Conception d’applications et bases de données',
      'Projets réels et mise en situation professionnelle',
    ],
    cta: { label: 'Voir la formation', to: '/formations/cda' },
  },
  {
    id: 'blockchain',
    date: 'Prochainement',
    title: 'Chef de projet de solutions Blockchain',
    badge: 'Sur demande · nous contacter',
    summary:
      'Une formation pour comprendre les cas d’usage de la blockchain et piloter des projets innovants dans un environnement réglementé.',
    highlights: [
      'Fondamentaux de la blockchain',
      'Cadrage de cas d’usage et gouvernance',
      'Gestion de projet et sécurité',
    ],
    cta: { label: 'Voir la formation', to: '/formations/blockchain' },
  },
]

export const keyStats: KeyStat[] = [
  {
    label: "Taux de réussite et d'insertion à 6 mois",
    value: '95 %',
    detail: 'Promotion 2021',
  },
  {
    label: "Taux de réussite et d'insertion à 6 mois",
    value: '79 %',
    detail: 'Promotion 2022',
  },
  {
    label: 'Salaire moyen après la formation',
    value: '38 k€',
    detail: 'Moyenne observée',
  },
  {
    label: 'Durée du parcours',
    value: '3 + 6 mois',
    detail: '3 mois en centre, 6 mois en entreprise',
  },
]

export const modules: TrainingModule[] = [
  { id: 'cadrage', title: 'Recueil et cadrage du besoin', duration: '4 jours' },
  { id: 'recette', title: "Test et recette d'application", duration: '6 jours' },
  { id: 'pilotage', title: 'Gestion et pilotage de projet', duration: '6 jours' },
  { id: 'transformation', title: 'Transformation numérique', duration: '3 jours' },
  { id: 'sql', title: 'Bases de données et SQL', duration: '6 jours' },
  { id: 'uml', title: 'UML', duration: '4 jours' },
]

export const partners: Partner[] = [
  { name: 'France Travail', src: assets.franceTravail, width: 80, height: 80 },
  { name: 'Région Île-de-France', src: assets.regionIleDeFrance, width: 170, height: 62 },
  { name: 'AFM Téléthon', src: assets.afmTelethon, width: 240, height: 43 },
  { name: 'Yogosha', src: assets.yogosha, width: 190, height: 54 },
]

export const certificationLabels: LabelLogo[] = [
  { name: 'Qualiopi', src: assets.qualiopi, width: 140, height: 65 },
  { name: 'Datadock', src: assets.datadock, width: 56, height: 60 },
]

export const funding = {
  amount: '8 850 € HT',
  amountWithTax: '10 620 € TTC',
  description:
    'Éligibles au CPF. Coût de 8 850 € HT (10 620 € TTC), pris en charge en tout ou en partie par France Travail, le Conseil régional, Transitions Pro, les OPCO…',
  recognition: [
    'Certifications reconnues RNCP (niveau 7 et niveau 6)',
    'Éligible CPF et accessible via la VAE',
    "Possibilité d'obtenir un bloc de compétences",
  ],
}

export const contactDetails = {
  address: '1 voie Félix Éboué, 94000 Créteil',
  phone: '01 48 98 94 82',
  phoneHref: 'tel:+33148989482',
  whatsapp: '06 51 14 85 32',
  whatsappHref: 'https://wa.me/33651148532',
  email: 'contact@www.cefisi.com',
  emailHref: 'mailto:contact@www.cefisi.com',
  infoMeetingUrl: 'https://www.cefisi.com/contactez-nous/',
  privacyPath: '/politique-de-confidentialite',
} as const

export const footerColumns: FooterColumn[] = [
  {
    title: 'Formations',
    links: [
      { label: 'Toutes les formations', to: '/formations' },
      { label: 'MOA en SI', to: '/formations/moa-si' },
      { label: "Concepteur développeur d'applications", to: '/formations/cda' },
      { label: 'No code', to: '/formations/no-code' },
      { label: 'Chef de projet blockchain', to: '/formations/blockchain' },
    ],
  },
  {
    title: 'Le CEFISI',
    links: [
      { label: 'Notre approche', to: '/approche' },
      { label: 'Équipe', to: '/equipe' },
      { label: 'Contact', to: '/contact' },
      { label: 'Candidater', href: env.candidatureUrl, external: true },
    ],
  },
  {
    title: 'Informations légales',
    links: [
      { label: 'Politique de confidentialité', to: contactDetails.privacyPath },
      { label: 'Mentions légales', to: '/mentions-legales' },
      { label: 'Plan du site', to: '/plan-du-site' },
    ],
  },
]
