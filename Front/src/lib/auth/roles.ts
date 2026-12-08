import type { Role } from '@/lib/db/types'

/** Correspondance rôles du back (anglais, majuscules) et du front (français, minuscules). */
const backendToFront: Record<string, Role> = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  TEACHER: 'enseignant',
  STUDENT: 'etudiant',
}

export function toFrontRole(backendRole: string): Role | null {
  return backendToFront[backendRole] ?? null
}
