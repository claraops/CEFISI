import { ApiError } from '@/lib/api'
import type { ApiUser } from '@/lib/auth/api-types'
import { toFrontRole } from '@/lib/auth/roles'
import type { Role } from '@/lib/db/types'

export type AuthUser = {
  id: string
  prenom: string
  nom: string
  email: string
  role: Role
}

export function toAuthUser(apiUser: ApiUser): AuthUser | null {
  const role = toFrontRole(apiUser.role)
  if (!role) {
    return null
  }
  return {
    id: String(apiUser.id),
    prenom: apiUser.firstName,
    nom: apiUser.lastName,
    email: apiUser.email,
    role,
  }
}

export function loginErrorMessage(error: unknown): { error: string; retryAfterSeconds?: number } {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return { error: 'Identifiant ou mot de passe incorrect.' }
    }
    if (error.status === 429) {
      return {
        error: 'Trop de tentatives échouées. Le compte est temporairement bloqué.',
        retryAfterSeconds: error.retryAfterSeconds,
      }
    }
    if (error.status === 403) {
      return { error: 'La protection de sécurité a expiré. Rechargez la page et réessayez.' }
    }
    if (error.status === 0) {
      return { error: 'Le serveur est injoignable. Réessayez dans un instant.' }
    }
  }
  return { error: 'Une erreur est survenue. Réessayez dans un instant.' }
}

