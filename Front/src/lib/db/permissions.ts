import type { Role } from '@/lib/db/types'

/**
 * Matrice des droits (F9). Même grille que la section 3 du cahier des charges et que la table
 * `permission` du back : un droit est un code `FONCTIONNALITE:ACTION`.
 * Les valeurs par défaut sont des hypothèses à confirmer avec la cliente.
 */

export type PermissionAction = 'V' | 'T' | 'C' | 'M' | 'S'

export const actionLabels: Record<PermissionAction, string> = {
  V: 'Voir',
  T: 'Télécharger',
  C: 'Créer',
  M: 'Modifier',
  S: 'Supprimer',
}

export type PermissionFeature = {
  key: string
  label: string
  actions: PermissionAction[]
  /** Rôles pour lesquels le droit ne vaut que pour leurs propres éléments (règle des services). */
  ownOnly?: Role[]
}

export const permissionFeatures: PermissionFeature[] = [
  { key: 'PAGES', label: 'Pages publiques', actions: ['V', 'C', 'M', 'S'] },
  { key: 'CONTACT_SEND', label: 'Envoi d’un message de contact', actions: ['C'] },
  { key: 'CONTACT_MESSAGES', label: 'Messages de contact reçus', actions: ['V', 'S'] },
  {
    key: 'DOCUMENTS',
    label: 'Documents de cours (PDF)',
    actions: ['V', 'T', 'C', 'M', 'S'],
    ownOnly: ['enseignant'],
  },
  {
    key: 'FOLDERS',
    label: 'Dossiers de l’intranet',
    actions: ['V', 'C', 'M', 'S'],
    ownOnly: ['enseignant'],
  },
  { key: 'PROFILE', label: 'Profil personnel', actions: ['V', 'M'] },
  { key: 'USERS', label: 'Utilisateurs et inscriptions', actions: ['V', 'C', 'M', 'S'] },
  { key: 'ROLES', label: 'Rôles et droits', actions: ['V', 'C', 'M', 'S'] },
  { key: 'SETTINGS', label: 'Paramètres et sécurité', actions: ['V', 'M'] },
]

export const permissionCode = (feature: string, action: PermissionAction) =>
  `${feature}:${action}`

/** Colonne « visiteur » : pas un rôle de compte, jamais modifiable. */
export const visitorPermissions: string[] = ['PAGES:V', 'CONTACT_SEND:C']

/** Le super admin garde tous les droits : sa colonne est verrouillée. */
export const lockedRole: Role = 'super_admin'

export const editableRoles: Role[] = ['etudiant', 'enseignant', 'admin']

function codes(map: Record<string, string>) {
  return Object.entries(map).flatMap(([feature, letters]) =>
    [...letters].map((letter) => `${feature}:${letter}`),
  )
}

export const defaultRolePermissions: Record<Role, string[]> = {
  etudiant: codes({ PAGES: 'V', CONTACT_SEND: 'C', DOCUMENTS: 'VT', FOLDERS: 'V', PROFILE: 'VM' }),
  enseignant: codes({
    PAGES: 'V',
    CONTACT_SEND: 'C',
    CONTACT_MESSAGES: 'VS',
    DOCUMENTS: 'VTCMS',
    FOLDERS: 'VCM',
    PROFILE: 'VM',
  }),
  admin: codes({
    PAGES: 'VCMS',
    CONTACT_SEND: 'C',
    CONTACT_MESSAGES: 'VS',
    DOCUMENTS: 'VTCMS',
    FOLDERS: 'VCMS',
    PROFILE: 'VM',
    USERS: 'VCMS',
    ROLES: 'V',
  }),
  super_admin: codes({
    PAGES: 'VCMS',
    CONTACT_SEND: 'C',
    CONTACT_MESSAGES: 'VS',
    DOCUMENTS: 'VTCMS',
    FOLDERS: 'VCMS',
    PROFILE: 'VM',
    USERS: 'VCMS',
    ROLES: 'VCMS',
    SETTINGS: 'VM',
  }),
}
