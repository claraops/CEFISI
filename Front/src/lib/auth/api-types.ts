/** Formes JSON renvoyées par l'API d'authentification et de gestion des rôles. */
export type ApiUser = {
  id: number
  username: string
  firstName: string
  lastName: string
  email: string
  role: string
}

export type ApiPermission = { code: string; description: string }

export type ApiRole = {
  id: number
  label: string
  editable: boolean
  permissions: string[]
}

export type ApiRoleMatrix = { permissions: ApiPermission[]; roles: ApiRole[] }
