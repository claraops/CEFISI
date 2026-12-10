import { describe, expect, it } from 'vitest'
import { pagePath, parseContent, slugify } from '@/lib/pages'

describe('pages', () => {
  it('garde les adresses françaises des pages légales', () => {
    expect(pagePath('legal-notice')).toBe('/mentions-legales')
    expect(pagePath('privacy-policy')).toBe('/politique-de-confidentialite')
    expect(pagePath('a-propos')).toBe('/pages/a-propos')
  })

  it('propose une adresse sans accent ni caractère spécial', () => {
    expect(slugify('  Où nous trouver ? ')).toBe('ou-nous-trouver')
  })

  it('découpe titres, puces et paragraphes', () => {
    expect(parseContent('## Titre\nTexte\nsuite\n\n- a\n- b')).toEqual([
      { type: 'heading', text: 'Titre' },
      { type: 'paragraph', text: 'Texte suite' },
      { type: 'list', items: ['a', 'b'] },
    ])
  })
})
