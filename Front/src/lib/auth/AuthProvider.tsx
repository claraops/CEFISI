import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { env } from '@/config/env'
import { ApiError, apiRequest } from '@/lib/api/client'
import {
  dataStore,
  hydrate,
  initializeDatabase,
  isRemoteEnabled,
  loadAuthenticatedDatabase,
} from '@/lib/db/store'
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
  login: (email: string, password: string) => Promise<LoginResult>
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

function lockMessage(attempt: { lockedUntil: number } | undefined) {
  if (!attempt || attempt.lockedUntil <= Date.now()) {
    return null
  }

  const minutes = Math.max(1, Math.ceil((attempt.lockedUntil - Date.now()) / 60000))
  return `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const database = useDatabase()
  const [userId, setUserId] = useState<string | null>(() => readSession())
  const [sessionSource, setSessionSource] = useState<'api' | 'local' | null>(null)

  const user = userId
    ? (database.utilisateurs.find((compte) => compte.id === userId) ?? null)
    : null

  /**
   * Mémorise l'utilisateur connecté même si la base complète n'a pas encore été
   * rechargée (par exemple si `/api/bootstrap` échoue juste après le login).
   */
  const rememberUser = useCallback((compte: Utilisateur) => {
    const current = dataStore.getSnapshot()
    if (!current.utilisateurs.some((candidate) => candidate.id === compte.id)) {
      hydrate({ ...current, utilisateurs: [compte, ...current.utilisateurs] })
    }
    writeSession(compte.id)
    setUserId(compte.id)
  }, [])

  // Au démarrage : charge le contenu public puis restaure la session serveur.
  useEffect(() => {
    let cancelled = false

    async function restore() {
      if (env.dataSource === 'local') {
        setSessionSource('local')
        return
      }

      const publicData = await initializeDatabase()
      if (cancelled) {
        return
      }

      // API injoignable : on garde le repli local.
      if (!publicData) {
        setSessionSource('local')
        return
      }

      try {
        const me = await apiRequest<Utilisateur>('/me', { timeoutMs: 3000 })
        if (cancelled) {
          return
        }
        setSessionSource('api')
        rememberUser(me)
        await loadAuthenticatedDatabase()
      } catch (error) {
        if (cancelled) {
          return
        }
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          // Pas de session serveur : on efface une éventuelle session locale périmée.
          writeSession(null)
          setUserId(null)
          setSessionSource('api')
          return
        }
        setSessionSource('local')
      }
    }

    restore()

    return () => {
      cancelled = true
    }
  }, [rememberUser])

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      const normalizedEmail = email.trim().toLowerCase()

      if (env.dataSource !== 'local') {
        try {
          const compte = await apiRequest<Utilisateur>('/auth/login', {
            method: 'POST',
            body: { email: normalizedEmail, password },
            timeoutMs: 10000,
          })
          setSessionSource('api')
          rememberUser(compte)
          await loadAuthenticatedDatabase()
          return { ok: true, user: compte }
        } catch (error) {
          if (error instanceof ApiError) {
            return {
              ok: false,
              error: error.message || 'Adresse e-mail ou mot de passe incorrect.',
            }
          }
          if (env.dataSource === 'api') {
            return {
              ok: false,
              error: 'Le serveur est injoignable. Réessayez dans quelques instants.',
            }
          }
          // Mode « auto » : l'API ne répond pas, on bascule sur le repli local.
        }
      }

      const attempts = readAttempts()
      const attempt = attempts[normalizedEmail]
      const locked = lockMessage(attempt)
      if (locked) {
        return { ok: false, error: locked }
      }

      const compte = dataStore
        .getSnapshot()
        .utilisateurs.find((candidate) => candidate.email.toLowerCase() === normalizedEmail)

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
      rememberUser(compte)
      setSessionSource('local')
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
    [rememberUser],
  )

  const logout = useCallback(() => {
    const remote = sessionSource === 'api' || isRemoteEnabled()

    if (user && !remote) {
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
    setSessionSource(null)

    if (env.dataSource !== 'local') {
      apiRequest('/auth/logout', { method: 'POST' }).catch(() => {
        // La session locale est déjà effacée : rien de plus à faire.
      })
    }
  }, [user, sessionSource])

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
