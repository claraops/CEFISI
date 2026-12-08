import type { Role } from '@/lib/db/types'

/** Correspondance entre le vocabulaire de l'API (anglais, majuscules) et celui des écrans. */
export type SessionMode = 'ONSITE' | 'HYBRID' | 'REMOTE'

const sessionModeLabels: Record<SessionMode, string> = {
  ONSITE: 'Présentiel',
  HYBRID: 'Hybride',
  REMOTE: 'Distanciel',
}

export function sessionModeLabel(mode: string) {
  return sessionModeLabels[mode as SessionMode] ?? 'À préciser'
}

export type ContactStatus = 'NEW' | 'READ' | 'ARCHIVED'

const contactStatusLabels: Record<ContactStatus, string> = {
  NEW: 'Nouveau',
  READ: 'Lu',
  ARCHIVED: 'Archivé',
}

export function contactStatusLabel(status: string) {
  return contactStatusLabels[status as ContactStatus] ?? status
}

/** Places restantes : jamais négatif, et inconnu tant que la capacité n'est pas renseignée. */
export function placesLeft(capacity: number, enrolled: number): number | null {
  return capacity > 0 ? Math.max(0, capacity - enrolled) : null
}

/** Les identifiants numériques de l'API deviennent des chaînes dans les écrans (clés React, URL). */
export const idToString = (id: number) => String(id)

export const staffRoles: Role[] = ['super_admin', 'admin']
