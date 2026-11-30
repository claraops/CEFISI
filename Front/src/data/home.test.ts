import { describe, expect, it } from 'vitest'
import { footerColumns, keyStats, modules, navigation, sessions } from './home'

describe('mocks de la page d’accueil', () => {
  it('expose une navigation complète et sans doublon', () => {
    const hrefs = navigation.map((item) => item.href)

    expect(hrefs).toHaveLength(5)
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })

  it('présente les trois rentrées prévues', () => {
    expect(sessions).toHaveLength(3)
    expect(sessions.map((session) => session.id)).toEqual(['moa-si', 'cda', 'blockchain'])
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
  })
})
