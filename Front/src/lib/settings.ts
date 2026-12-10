/** Formes et validation côté client des réglages de l'API (le back refait la même validation). */
export type ApiSetting = {
  key: string
  group: string
  type: 'INT' | 'URL' | 'FIGURES' | 'PARTNERS' | 'TEXT' | 'BOOL' | 'DECIMAL'
  value: string
  defaultValue: string
  min: number | null
  max: number | null
}

export type ApiSettings = { settings: ApiSetting[]; uploadCeilingMb: number }

export type KeyFigure = { value: string; label: string; detail: string }

export type BlockedLogin = {
  userId: number
  username: string
  ipAddress: string
  blockedAt: string
  blockedUntil: string
}

export const MAX_KEY_FIGURES = 6

export function parseFigures(json: string): KeyFigure[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed) ? (parsed as KeyFigure[]) : []
  } catch {
    return []
  }
}

export const MAX_PARTNERS = 12
export type PartnerEntry = { name: string; logo: string }

export function parsePartners(json: string): PartnerEntry[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed) ? (parsed as PartnerEntry[]) : []
  } catch {
    return []
  }
}

export function validateSetting(setting: ApiSetting, value: string): string | null {
  const text = value.trim()
  if (setting.type === 'INT') {
    if (!/^\d+$/.test(text)) {
      return 'Saisissez un nombre entier.'
    }
    const number = Number(text)
    if (setting.min !== null && number < setting.min) {
      return `La valeur minimale est ${setting.min}.`
    }
    if (setting.max !== null && number > setting.max) {
      return `La valeur maximale est ${setting.max}.`
    }
    return null
  }
  if (setting.type === 'URL') {
    try {
      const url = new URL(text)
      return url.protocol === 'https:' && url.hostname
        ? null
        : 'Le lien doit commencer par https://.'
    } catch {
      return 'Saisissez un lien valide commençant par https://.'
    }
  }
  if (setting.type === 'TEXT') {
    return setting.max !== null && text.length > setting.max
      ? `Au plus ${setting.max} caractères.`
      : null
  }
  if (setting.type === 'BOOL') {
    return text === 'true' || text === 'false' ? null : 'Choisissez oui ou non.'
  }
  if (setting.type === 'DECIMAL') {
    const number = Number(text)
    if (text === '' || !Number.isFinite(number)) {
      return 'Saisissez un nombre.'
    }
    return setting.min !== null &&
      setting.max !== null &&
      (number < setting.min || number > setting.max)
      ? `La valeur doit être entre ${setting.min} et ${setting.max}.`
      : null
  }
  if (setting.type === 'PARTNERS') {
    const partners = parsePartners(text)
    if (partners.length === 0 || partners.length > MAX_PARTNERS) {
      return `Ajoutez entre 1 et ${MAX_PARTNERS} partenaires.`
    }
    return partners.every(
      (p) => p.name.trim() && /^([A-Za-z][A-Za-z0-9]*|https:\/\/\S+)$/.test(p.logo.trim()),
    )
      ? null
      : 'Chaque partenaire a un nom et un logo (clé d’image ou URL https).'
  }
  const figures = parseFigures(text)
  if (figures.length === 0 || figures.length > MAX_KEY_FIGURES) {
    return `Ajoutez entre 1 et ${MAX_KEY_FIGURES} chiffres clés.`
  }
  return figures.every((f) => f.value.trim() && f.label.trim())
    ? null
    : 'Chaque chiffre a une valeur et un libellé.'
}

export function changedKeys(settings: ApiSetting[], draft: Record<string, string>) {
  return settings.filter(
    (setting) => (draft[setting.key] ?? setting.value).trim() !== setting.value.trim(),
  )
}
