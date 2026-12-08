import { describe, expect, it } from 'vitest'
import { auditQuery, diffLines, labelOfAction } from '@/lib/audit'

describe('historique des modifications', () => {
  it('compare avant et après ligne par ligne', () => {
    const lines = diffLines('A\nB', 'B\nC')

    expect(lines).toEqual([
      { text: 'A', kind: 'removed' },
      { text: 'C', kind: 'added' },
      { text: 'B', kind: 'same' },
    ])
  })

  it('gère une valeur absente', () => {
    expect(diffLines(null, '3')).toEqual([{ text: '3', kind: 'added' }])
    expect(diffLines('5', null)).toEqual([{ text: '5', kind: 'removed' }])
    expect(diffLines(null, null)).toEqual([])
  })

  it('construit la requête sans filtre vide', () => {
    expect(auditQuery({ actor: ' ', targetType: '', from: '', to: '', page: 0 })).toBe(
      'page=0&size=20',
    )
    expect(
      auditQuery({
        actor: 'alice',
        targetType: 'role',
        from: '2026-01-01',
        to: '2026-01-31',
        page: 2,
      }),
    ).toBe('page=2&size=20&actor=alice&targetType=role&from=2026-01-01&to=2026-01-31')
  })

  it('traduit les actions connues et garde les autres telles quelles', () => {
    expect(labelOfAction('USER_UNLOCKED')).toBe('Compte débloqué')
    expect(labelOfAction('SOMETHING_NEW')).toBe('SOMETHING_NEW')
  })
})
