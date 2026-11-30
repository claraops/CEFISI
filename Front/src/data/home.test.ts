import { describe, expect, it } from 'vitest'
import { formations } from './formations'
import { footerColumns, keyStats, modules, navigation, sessions } from './home'

describe('mocks de la page d’accueil', () => {
  it('expose une navigation complète et sans doublon', () => {
    const routes = navigation.map((item) => item.to)

    expect(routes).toHaveLength(5)
    expect(new Set(routes).size).toBe(routes.length)
    expect(routes).toContain('/formations')
    expect(routes).toContain('/contact')
  })

  it('présente les trois rentrées prévues', () => {
    expect(sessions).toHaveLength(3)
    expect(sessions.map((session) => session.id)).toEqual(['moa-si', 'cda', 'blockchain'])
  })

  it('relie chaque rentrée à une fiche formation existante', () => {
    const slugs = new Set(formations.map((formation) => formation.slug))
    const linkedSlugs = sessions.map((session) => session.cta.to?.replace('/formations/', ''))

    expect(linkedSlugs).toEqual(['moa-si', 'cda', 'blockchain'])
    linkedSlugs.forEach((slug) => expect(slugs.has(slug ?? '')).toBe(true))
  })

  it('conserve les chiffres clés et les modules de la maquette', () => {
    expect(keyStats).toHaveLength(4)
    expect(modules).toHaveLength(6)
  })

  it('prépare les colonnes du footer', () => {
    expect(footerColumns.map((column) => column.title)).toEqual([
      'Formations',
      'Le CEFISI',
      'Informations légales',
    ])

    const internalLinks = footerColumns.flatMap((column) =>
      column.links.filter((link) => link.to).map((link) => link.to),
    )

    expect(internalLinks.length).toBeGreaterThan(0)
    internalLinks.forEach((to) => expect(to?.startsWith('/')).toBe(true))
  })
})
