import type { ApiRoleMatrix } from '@/lib/auth/api-types'
import { toFrontRole } from '@/lib/auth/roles'
import type { Role } from '@/lib/db/types'

/**
 * Matrice des droits (F9). Même grille que la section 3 du cahier des charges et que la table
 * `permission` du back : un droit est un code `FONCTIONNALITE:ACTION`.
 * Les droits par défaut sont dans `Database/init/03-seed.sql` (hypothèses à confirmer avec la cliente).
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

/** Le super admin garde tous les droits : sa colonne est verrouillée (le back refuse aussi, 409). */
export const lockedRole: Role = 'super_admin'

export const editableRoles: Role[] = ['etudiant', 'enseignant', 'admin']

export type RoleColumn = { id: number; editable: boolean; permissions: string[] }

/** Range la matrice renvoyée par l'API par rôle du front (les rôles inconnus du front sont ignorés). */
export function matrixByRole(matrix: ApiRoleMatrix): Partial<Record<Role, RoleColumn>> {
  const result: Partial<Record<Role, RoleColumn>> = {}
  for (const role of matrix.roles) {
    const frontRole = toFrontRole(role.label)
    if (frontRole) {
      result[frontRole] = { id: role.id, editable: role.editable, permissions: [...role.permissions] }
    }
  }
  return result
}

export const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join() === [...b].sort().join()
