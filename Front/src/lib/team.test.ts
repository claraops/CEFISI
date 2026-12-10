import { describe, expect, it } from 'vitest'
import { moveId, resolvePhoto } from '@/lib/team'

describe('team', () => {
  it('moves an id by one step and stays in bounds', () => {
    expect(moveId([1, 2, 3], 2, -1)).toEqual([2, 1, 3])
    expect(moveId([1, 2, 3], 1, -1)).toEqual([1, 2, 3])
    expect(moveId([1, 2, 3], 3, 1)).toEqual([1, 2, 3])
  })

  it('resolves bundled keys, https urls and falls back to the logo', () => {
    expect(resolvePhoto('michel-plasse')).toContain('michel-plasse')
    expect(resolvePhoto('https://cdn.test/a.png')).toBe('https://cdn.test/a.png')
    expect(resolvePhoto('unknown-key')).toContain('logo')
    expect(resolvePhoto(null)).toContain('logo')
  })
})
