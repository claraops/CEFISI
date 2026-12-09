import { contactDetails } from '@/data/home'
import { usePublicSettings } from '@/lib/publicSettings'

export type SiteSettings = {
  nomSite: string
  accroche: string
  email: string
  telephone: string
  whatsapp: string
  adresse: string
  latitude: number
  longitude: number
  linkedinUrl: string
  annonceActive: boolean
  annonceTexte: string
  maintenance: boolean
  candidatureUrl: string
  infoMeetingUrl: string
}

/** Valeurs affichées le temps du chargement ou si l'API échoue : les mêmes que les réglages par défaut du back. */
const fallback: SiteSettings = {
  nomSite: 'CEFISI',
  accroche: "La reconversion agile en informatique d'entreprise",
  email: contactDetails.email,
  telephone: contactDetails.phone,
  whatsapp: contactDetails.whatsapp,
  adresse: contactDetails.address,
  latitude: contactDetails.latitude,
  longitude: contactDetails.longitude,
  linkedinUrl: contactDetails.linkedinUrl,
  annonceActive: false,
  annonceTexte: '',
  maintenance: false,
  candidatureUrl: 'https://candidatures-cefisi.com',
  infoMeetingUrl: contactDetails.infoMeetingUrl,
}

/** Coordonnées et réglages du site : l'API (`/settings/public`) est la seule source, modifiable depuis la configuration du site. */
export function useSiteSettings(): SiteSettings {
  const state = usePublicSettings()
  if (state.status !== 'ready') return fallback
  const { site, applicationUrl, infoMeetingUrl } = state.data
  return {
    nomSite: site.name,
    accroche: site.tagline,
    email: site.email,
    telephone: site.phone,
    whatsapp: site.whatsapp,
    adresse: site.address,
    latitude: site.latitude ?? fallback.latitude,
    longitude: site.longitude ?? fallback.longitude,
    linkedinUrl: site.linkedinUrl,
    annonceActive: site.bannerActive,
    annonceTexte: site.bannerText,
    maintenance: site.maintenance,
    candidatureUrl: applicationUrl,
    infoMeetingUrl,
  }
}
