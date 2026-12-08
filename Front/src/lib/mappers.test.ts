import { describe, expect, it } from 'vitest'
import { contactStatusLabel, idToString, placesLeft, sessionModeLabel } from '@/lib/mappers'

describe('mappers de vocabulaire', () => {
  it('traduit les modes de session et les statuts de message', () => {
    expect(sessionModeLabel('HYBRID')).toBe('Hybride')
    expect(sessionModeLabel('??')).toBe('À préciser')
    expect(contactStatusLabel('NEW')).toBe('Nouveau')
    expect(contactStatusLabel('X')).toBe('X')
  })

  it('calcule les places restantes sans valeur négative', () => {
    expect(placesLeft(18, 14)).toBe(4)
    expect(placesLeft(10, 12)).toBe(0)
    expect(placesLeft(0, 0)).toBeNull()
  })

  it('convertit un identifiant en chaîne', () => {
    expect(idToString(42)).toBe('42')
  })
})
