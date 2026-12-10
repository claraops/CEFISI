import { contactDetails } from '@/data/home'

export const contactIntro =
  'Une question sur nos formations, les financements ou les modalités d’admission ? Écrivez-nous : l’équipe CEFISI vous répond dans les meilleurs délais.'

export const contactSubjects = [
  'Demande d’information',
  'Candidature',
  'Financement',
  'Entreprise et partenariat',
  'Autre demande',
] as const

export const contactAccess = {
  title: 'Nous trouver',
  address: contactDetails.address,
  description:
    'Au pied de l’A4/A86, à Créteil, le CEFISI est facilement accessible en transports en commun.',
  transport: [
    'Métro : Créteil — L’Échat (ligne 8)',
    'Bus et stations de vélos en libre-service à proximité',
    'Parking à proximité immédiate',
  ],
  mapLabel: 'Plan d’accès au CEFISI, 1 voie Félix Éboué à Créteil',
}

export const contactMeeting = {
  title: 'Nous rencontrer',
  description:
    'Inscrivez-vous à la prochaine réunion d’information pour découvrir les parcours, les financements et les modalités d’admission.',
}

export const contactFormNote =
  'Votre message est enregistré dans la messagerie du secrétariat. Les informations transmises servent uniquement à traiter votre demande et sont supprimées au bout de 12 mois. Vous pouvez demander leur suppression à tout moment.'
