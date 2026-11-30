import { describe, expect, it } from 'vitest'
import { approachMethod, approachValues } from './approche'
import { teamCommitments, teamMembers } from './equipe'

describe('mocks de l’approche pédagogique', () => {
  it('décrit la méthode agile et ses étapes', () => {
    expect(approachMethod.paragraphs).toHaveLength(2)
    expect(approachMethod.steps).toHaveLength(4)
  })

  it('présente trois valeurs sans doublon', () => {
    expect(approachValues).toHaveLength(3)

    const ids = approachValues.map((value) => value.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('mocks de l’équipe', () => {
  it('présente les quatre membres confirmés', () => {
    expect(teamMembers.map((member) => member.name)).toEqual([
      'Christophe Gnaho',
      'Yassir Kazar',
      'Richard François',
      'Romain Barcelo',
    ])
  })

  it('donne un rôle et des expertises à chaque membre', () => {
    teamMembers.forEach((member) => {
      expect(member.role.length).toBeGreaterThan(0)
      expect(member.expertise.length).toBeGreaterThan(0)
    })
  })

  it('conserve les engagements pédagogiques', () => {
    expect(teamCommitments).toHaveLength(3)
  })
})
