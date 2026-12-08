import { describe, expect, it } from 'vitest'
import { fromLines, toFormation, toLines, type ApiTraining } from '@/lib/trainings'

const base: ApiTraining = {
  id: 1, slug: 'cda', title: 'CDA', shortTitle: null, tagline: null, description: null, level: 'RNCP 6',
  levelBadge: null, duration: null, durationBadge: null, price: null, funding: null, certification: null,
  objectives: [], targetAudience: [], prerequisites: [], outcomes: [], evaluation: [], blocks: [],
  coverAccent: 'sky', brochure: null, featured: false, published: true, status: 'SOON', updatedAt: null, sessions: [],
}

describe('trainings', () => {
  it('uses safe fallbacks for missing fields and a soon status without session', () => {
    const f = toFormation(base)
    expect(f.shortTitle).toBe('CDA')
    expect(f.levelBadge).toBe('RNCP 6')
    expect(f.status).toBe('soon')
    expect(f.nextSessionShort).toBe('À venir')
  })

  it('is open when a session is planned', () => {
    const f = toFormation({
      ...base, status: 'OPEN',
      sessions: [{ id: 1, startDate: '2027-01-11', endDate: null, location: null, mode: 'ONSITE', status: 'OPEN', note: null, placesLeft: 5 }],
    })
    expect(f.status).toBe('open')
    expect(f.statusLabel).toBe('Rentrée ouverte')
  })

  it('round-trips list fields as lines and drops blanks', () => {
    expect(fromLines(' a \n\n b ')).toEqual(['a', 'b'])
    expect(toLines(['a', 'b'])).toBe('a\nb')
  })
})
