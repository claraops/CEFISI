import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, SESSION_EXPIRED_EVENT } from '@/lib/api'
import type { ApiUser } from '@/lib/auth/api-types'
import { loginErrorMessage, toAuthUser, type AuthUser } from '@/lib/auth/session'
import type { Role } from '@/lib/db/types'

export type LoginResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; retryAfterSeconds?: number }

type AuthContextValue = {
  user: AuthUser | null
  /** False tant que la session existante (cookie) n'a pas été vérifiée auprès du serveur. */
  ready: boolean
  /** Vrai quand le serveur a refusé un jeton en cours de session (expiré). */
  sessionExpired: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  login: (identifier: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
  hasRole: (...roles: Role[]) => boolean
  /** Met à jour l'identité affichée après une modification du profil. */
  applyApiUser: (apiUser: ApiUser) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function landingForRole(role: Role) {
  return role === 'super_admin' || role === 'admin' ? '/admin' : '/intranet'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get<ApiUser>('/me', { quiet401: true })
      .then((apiUser) => {
        if (!cancelled) {
          setUser(toAuthUser(apiUser))
        }
      })
      .catch(() => {
        // Pas de session valide : l'utilisateur reste déconnecté.
      })
      .finally(() => {
        if (!cancelled) {
          setReady(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onExpired = () => {
      setUser((current) => {
        if (current) {
          setSessionExpired(true)
        }
        return null
      })
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [])

  const login = useCallback(async (identifier: string, password: string): Promise<LoginResult> => {
    try {
      const apiUser = await api.post<ApiUser>(
        '/auth/login',
        { identifier: identifier.trim(), password },
        { quiet401: true },
      )
      const authUser = toAuthUser(apiUser)
      if (!authUser) {
        return { ok: false, error: 'Ce compte n’a pas de rôle reconnu.' }
      }
      setSessionExpired(false)
      setUser(authUser)
      return { ok: true, user: authUser }
    } catch (error) {
      return { ok: false, ...loginErrorMessage(error) }
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', undefined, { quiet401: true })
    } catch {
      // Le cookie expire de toute façon : on déconnecte localement.
    }
    setSessionExpired(false)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      sessionExpired,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'super_admin' || user?.role === 'admin',
      login,
      logout,
      hasRole: (...roles: Role[]) => (user ? roles.includes(user.role) : false),
      applyApiUser: (apiUser: ApiUser) => setUser(toAuthUser(apiUser)),
    }),
    [user, ready, sessionExpired, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }

  return context
}
