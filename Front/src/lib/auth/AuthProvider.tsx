import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { dataStore } from '@/lib/db/store'
import type { Role, Utilisateur } from '@/lib/db/types'
import { useDatabase } from '@/lib/db/useDatabase'

const SESSION_KEY = 'cefisi.auth.session.v1'
const ATTEMPTS_KEY = 'cefisi.auth.attempts.v1'
const MAX_ATTEMPTS = 5
const LOCK_DURATION_MS = 5 * 60 * 1000

type AttemptState = Record<string, { count: number; lockedUntil: number }>

export type LoginResult =
  | { ok: true; user: Utilisateur }
  | { ok: false; error: string }

type AuthContextValue = {
  user: Utilisateur | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => LoginResult
  logout: () => void
  hasRole: (...roles: Role[]) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function landingForRole(role: Role) {
  return role === 'super_admin' || role === 'admin' ? '/admin' : '/intranet'
}

function readSession(): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeSession(userId: string | null) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    if (userId) {
      window.localStorage.setItem(SESSION_KEY, userId)
    } else {
      window.localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Stockage indisponible : la session reste en mémoire.
  }
}

function readAttempts(): AttemptState {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY)
    return raw ? (JSON.parse(raw) as AttemptState) : {}
  } catch {
    return {}
  }
}

function writeAttempts(attempts: AttemptState) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts))
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const database = useDatabase()
  const [userId, setUserId] = useState<string | null>(() => readSession())

  const user = userId
    ? (database.utilisateurs.find((compte) => compte.id === userId) ?? null)
    : null

  useEffect(() => {
    if (!userId) {
      return
    }

    const exists = database.utilisateurs.some((compte) => compte.id === userId)
    if (!exists) {
      setUserId(null)
      writeSession(null)
    }
  }, [database.utilisateurs, userId])

  const login = useCallback(
    (email: string, password: string): LoginResult => {
      const normalizedEmail = email.trim().toLowerCase()
      const attempts = readAttempts()
      const attempt = attempts[normalizedEmail]

      if (attempt && attempt.lockedUntil > Date.now()) {
        const minutes = Math.max(1, Math.ceil((attempt.lockedUntil - Date.now()) / 60000))
        return {
          ok: false,
          error: `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.`,
        }
      }

      const compte = database.utilisateurs.find(
        (candidate) => candidate.email.toLowerCase() === normalizedEmail,
      )

      if (!compte || compte.motDePasse !== password) {
        const count = (attempt?.count ?? 0) + 1
        const lockedUntil = count >= MAX_ATTEMPTS ? Date.now() + LOCK_DURATION_MS : 0
        writeAttempts({
          ...attempts,
          [normalizedEmail]: { count: lockedUntil ? 0 : count, lockedUntil },
        })

        dataStore.addJournal({
          type: 'connexion',
          action: 'Échec de connexion',
          cible: lockedUntil ? 'Compte temporairement bloqué' : 'Identifiants incorrects',
          acteurNom: normalizedEmail || 'inconnu',
          statut: 'echec',
        })

        if (lockedUntil) {
          return {
            ok: false,
            error: 'Trop de tentatives. Le compte est bloqué pendant 5 minutes.',
          }
        }

        const remaining = MAX_ATTEMPTS - count
        return {
          ok: false,
          error: `Identifiants incorrects. ${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}.`,
        }
      }

      if (compte.statut === 'inactif') {
        return { ok: false, error: 'Ce compte est désactivé. Contactez un administrateur.' }
      }

      if (compte.statut === 'bloque') {
        return { ok: false, error: 'Ce compte est bloqué. Contactez un administrateur.' }
      }

      delete attempts[normalizedEmail]
      writeAttempts(attempts)
      writeSession(compte.id)
      setUserId(compte.id)
      dataStore.updateUtilisateur(compte.id, { derniereConnexion: new Date().toISOString() })
      dataStore.addJournal({
        type: 'connexion',
        action: 'Connexion réussie',
        cible: 'Espace sécurisé',
        acteurId: compte.id,
        acteurNom: `${compte.prenom} ${compte.nom}`,
        statut: 'succes',
      })

      return { ok: true, user: compte }
    },
    [database.utilisateurs],
  )

  const logout = useCallback(() => {
    if (user) {
      dataStore.addJournal({
        type: 'connexion',
        action: 'Déconnexion',
        cible: 'Espace sécurisé',
        acteurId: user.id,
        acteurNom: `${user.prenom} ${user.nom}`,
        statut: 'succes',
      })
    }

    writeSession(null)
    setUserId(null)
  }, [user])

  const hasRole = useCallback(
    (...roles: Role[]) => (user ? roles.includes(user.role) : false),
    [user],
  )

  const value: AuthContextValue = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'super_admin' || user?.role === 'admin',
    login,
    logout,
    hasRole,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }

  return context
}
