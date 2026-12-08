import { assets } from '@/config/assets'
import type { KeyFigure } from '@/lib/settings'

/** Formes des routes publiques de l'accueil : GET /api/sessions/next et GET /api/settings/public. */
export type ApiSessionStatus = 'OPEN' | 'WAITLIST' | 'FULL'

export type ApiNextSession = {
  id: number
  startDate: string
  endDate: string | null
  location: string | null
  status: ApiSessionStatus | string
  training: { id: number; slug: string; title: string; level: string }
}

export type ApiPartner = { name: string; logo: string }

export type SiteInfo = {
  name: string
  tagline: string
  email: string
  phone: string
  whatsapp: string
  address: string
  latitude: number | null
  longitude: number | null
  linkedinUrl: string
  bannerActive: boolean
  bannerText: string
  maintenance: boolean
}

export type PublicSettings = {
  site: SiteInfo
  applicationUrl: string
  infoMeetingUrl: string
  keyFigures: KeyFigure[]
  partners: ApiPartner[]
}

export type PartnerLogo = { name: string; src: string; width: number; height: number }

export function sessionStatusLabel(status: string) {
  if (status === 'OPEN') return 'Places disponibles'
  if (status === 'FULL') return 'Complet'
  if (status === 'WAITLIST') return 'Liste d’attente'
  return 'À confirmer'
}

/** `logo` est une clé d'image du front (`franceTravail`) ou une URL https ; sinon le partenaire est ignoré. */
export function partnerLogo(partner: ApiPartner): PartnerLogo | null {
  const known = (assets as Record<string, string>)[partner.logo]
  if (known) {
    return { name: partner.name, src: known, width: 160, height: 56 }
  }
  if (partner.logo.startsWith('https://')) {
    return { name: partner.name, src: partner.logo, width: 160, height: 56 }
  }
  return null
}

export function partnerLogos(partners: ApiPartner[]): PartnerLogo[] {
  return partners.flatMap((partner) => {
    const logo = partnerLogo(partner)
    return logo ? [logo] : []
  })
}
