import { describe, expect, it } from 'vitest'
import { formationLevels, formations, getFormation } from './formations'

describe('mocks du catalogue de formations', () => {
  it('expose quatre parcours avec des slugs uniques', () => {
    expect(formations).toHaveLength(4)

    const slugs = formations.map((formation) => formation.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs).toEqual(['moa-si', 'cda', 'no-code', 'blockchain'])
  })

  it('fournit un contenu complet pour chaque fiche', () => {
    formations.forEach((formation) => {
      expect(formation.title.length).toBeGreaterThan(0)
      expect(formation.tagline.length).toBeGreaterThan(0)
      expect(formation.objectives.length).toBeGreaterThan(0)
      expect(formation.blocks.length).toBeGreaterThan(0)
      expect(formation.outcomes.length).toBeGreaterThan(0)
      expect(formation.evaluation.length).toBeGreaterThan(0)
    })
  })

  it('utilise des niveaux cohérents avec les filtres du catalogue', () => {
    const levels = new Set<string>(formationLevels)

    formations.forEach((formation) => {
      expect(levels.has(formation.levelBadge)).toBe(true)
    })
  })

  it('marque le parcours Blockchain comme à venir', () => {
    const blockchain = getFormation('blockchain')

    expect(blockchain?.status).toBe('soon')
    expect(blockchain?.nextSession).toBe('Prochainement')
  })

  it('retrouve une formation par son slug et ignore les slugs inconnus', () => {
    expect(getFormation('moa-si')?.shortTitle).toBe('MOA en SI')
    expect(getFormation('inconnue')).toBeUndefined()
    expect(getFormation(undefined)).toBeUndefined()
  })
})
