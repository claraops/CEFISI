import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth/AuthProvider'
import type { Role } from '@/lib/db/types'

type RequireRoleProps = {
  roles: Role[]
  children: ReactNode
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { user, ready, sessionExpired } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-base-200" role="status">
        <div className="flex w-full max-w-sm flex-col gap-3 px-6" aria-label="Vérification de la session">
          <div className="skeleton h-6 w-2/3" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
        </div>
      </div>
    )
  }

  if (!user) {
    if (sessionExpired) {
      return <Navigate to="/session-expiree" replace state={{ from: location.pathname }} />
    }
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/403" replace />
  }

  return <>{children}</>
}
