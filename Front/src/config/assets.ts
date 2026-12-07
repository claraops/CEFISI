/**
 * Assets locaux issus de la maquette Figma et du site CEFISI.
 * Les URL temporaires du MCP ne doivent jamais être utilisées à l'exécution.
 */
export const assets = {
  logo: '/assets/brand/logo-cefisi.png',
  picto: '/assets/brand/picto-cefisi.png',
  insertion2022: '/assets/brand/insertion-2022.png',
  schema3Axes: '/assets/brand/schema-3-axes.png',
  analyseInsertion: '/assets/brand/analyse-insertion.png',
  franceTravail: '/assets/brand/france-travail.png',
  regionIleDeFrance: '/assets/brand/region-idf.png',
  qualiopi: '/assets/brand/qualiopi.png',
  datadock: '/assets/brand/datadock.png',
  afmTelethon: '/assets/brand/afm-telethon.png',
  yogosha: '/assets/brand/yogosha.png',
  campusRentree: '/assets/brand/campus-rentree.jpg',
  iconEuro: '/assets/brand/icon-euro.svg',
  iconShield: '/assets/brand/icon-shield.svg',
} as const

export const teamPhotos = {
  'manon-oubekkou': '/assets/equipe/karima-oubekkou.png',
  'michel-plasse': '/assets/equipe/michel-plasse.png',
  'christophe-gnaho': '/assets/equipe/christophe-gnaho.png',
  'yassir-kazar': '/assets/equipe/yassir-kazar.png',
  'richard-francois': '/assets/equipe/richard-francois.png',
  'romain-barcelo': '/assets/equipe/romain-barcelo.png',
  'jean-francois-bonnet': '/assets/equipe/jean-francois-bonnet.png',
} as const

export type TeamPhotoId = keyof typeof teamPhotos
