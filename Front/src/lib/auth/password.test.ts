import { describe, expect, it } from 'vitest'
import { isStrongPassword, passwordScore } from '@/lib/auth/password'

describe('règle de mot de passe', () => {
  it('compte les critères satisfaits', () => {
    expect(passwordScore('')).toBe(0)
    expect(passwordScore('abc')).toBe(1)
    expect(passwordScore('Abcdefghijkl')).toBe(3)
  })

  it('accepte seulement 12 caractères avec minuscule, majuscule et chiffre', () => {
    expect(isStrongPassword('Brand-New-Passw0rd')).toBe(true)
    expect(isStrongPassword('Short1a')).toBe(false)
    expect(isStrongPassword('alllowercase123456')).toBe(false)
  })
})
