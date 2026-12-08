import { describe, expect, it } from 'vitest'
import { partnerLogo, partnerLogos, sessionStatusLabel } from '@/lib/home'

describe('données de l’accueil', () => {
  it('traduit le statut de recrutement', () => {
    expect(sessionStatusLabel('OPEN')).toBe('Places disponibles')
    expect(sessionStatusLabel('FULL')).toBe('Complet')
    expect(sessionStatusLabel('WAITLIST')).toBe('Liste d’attente')
    expect(sessionStatusLabel('???')).toBe('À confirmer')
  })

  it('résout un logo par clé d’image ou par URL https', () => {
    expect(partnerLogo({ name: 'France Travail', logo: 'franceTravail' })?.src).toContain(
      'france-travail',
    )
    expect(partnerLogo({ name: 'X', logo: 'https://example.org/x.png' })?.src).toBe(
      'https://example.org/x.png',
    )
  })

  it('ignore un logo inconnu ou non sûr', () => {
    expect(partnerLogo({ name: 'X', logo: 'nope' })).toBeNull()
    expect(partnerLogo({ name: 'X', logo: 'http://example.org/x.png' })).toBeNull()
    expect(partnerLogo({ name: 'X', logo: 'javascript:alert(1)' })).toBeNull()
    expect(
      partnerLogos([
        { name: 'A', logo: 'franceTravail' },
        { name: 'B', logo: 'nope' },
      ]),
    ).toHaveLength(1)
  })
})
