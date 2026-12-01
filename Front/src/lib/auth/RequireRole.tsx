import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { landingForRole, useAuth } from '@/lib/auth/AuthProvider'
import type { Role } from '@/lib/db/types'

type RequireRoleProps = {
  roles: Role[]
  children: ReactNode
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={landingForRole(user.role)} replace />
  }

  return <>{children}</>
}
