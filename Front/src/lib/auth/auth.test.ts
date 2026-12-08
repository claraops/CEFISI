import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api'
import { landingForRole } from '@/lib/auth/AuthProvider'
import { loginErrorMessage, toAuthUser } from '@/lib/auth/session'
import { toFrontRole } from '@/lib/auth/roles'
import { matrixByRole, sameSet } from '@/lib/db/permissions'

describe('correspondance des rôles back et front', () => {
  it('traduit les quatre rôles du back et ignore les inconnus', () => {
    expect(toFrontRole('SUPER_ADMIN')).toBe('super_admin')
    expect(toFrontRole('ADMIN')).toBe('admin')
    expect(toFrontRole('TEACHER')).toBe('enseignant')
    expect(toFrontRole('STUDENT')).toBe('etudiant')
    expect(toFrontRole('GUEST')).toBeNull()
  })

  it('construit l’utilisateur du front depuis la réponse de l’API', () => {
    const user = toAuthUser({
      id: 7,
      username: 'jdoe',
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@cefisi.test',
      role: 'TEACHER',
    })

    expect(user).toEqual({
      id: '7',
      prenom: 'Jane',
      nom: 'Doe',
      email: 'jane@cefisi.test',
      role: 'enseignant',
    })
    expect(user && landingForRole(user.role)).toBe('/intranet')
    expect(landingForRole('admin')).toBe('/admin')
  })
})

describe('messages de connexion', () => {
  it('ne distingue pas compte inconnu et mauvais mot de passe', () => {
    expect(loginErrorMessage(new ApiError(401, 'Invalid credentials')).error).toBe(
      'Identifiant ou mot de passe incorrect.',
    )
  })

  it('transmet la durée de blocage sur un 429', () => {
    const result = loginErrorMessage(new ApiError(429, 'Too many', 900))

    expect(result.retryAfterSeconds).toBe(900)
    expect(result.error).toContain('bloqué')
  })

  it('traite le serveur injoignable et les erreurs inattendues', () => {
    expect(loginErrorMessage(new ApiError(0, 'x')).error).toContain('injoignable')
    expect(loginErrorMessage(new Error('boom')).error).toContain('erreur')
  })
})

describe('matrice des droits venant de l’API', () => {
  it('range les rôles par rôle du front et garde le verrouillage', () => {
    const byRole = matrixByRole({
      permissions: [],
      roles: [
        { id: 1, label: 'SUPER_ADMIN', editable: false, permissions: ['ROLES:M'] },
        { id: 4, label: 'STUDENT', editable: true, permissions: ['DOCUMENTS:V'] },
        { id: 9, label: 'OTHER', editable: true, permissions: [] },
      ],
    })

    expect(byRole.super_admin?.editable).toBe(false)
    expect(byRole.etudiant).toEqual({ id: 4, editable: true, permissions: ['DOCUMENTS:V'] })
    expect(Object.keys(byRole)).toHaveLength(2)
  })

  it('compare deux ensembles de droits sans tenir compte de l’ordre', () => {
    expect(sameSet(['A', 'B'], ['B', 'A'])).toBe(true)
    expect(sameSet(['A'], ['A', 'B'])).toBe(false)
  })
})
