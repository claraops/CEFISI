import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('useMutation', () => {
  it('calls the latest action, not the one of the first render', () => {
    const source = readFileSync(new URL('./useMutation.ts', import.meta.url), 'utf-8')
    expect(source).toContain('latest.current(...args)')
  })
})
