import { describe, expect, it } from 'vitest'
import { changedKeys, validateSetting, type ApiSetting } from '@/lib/settings'

const base = { group: 'g', defaultValue: '', min: null, max: null }
const int: ApiSetting = {
  ...base,
  key: 'login.max-failures',
  type: 'INT',
  value: '5',
  min: 1,
  max: 20,
}
const url: ApiSetting = { ...base, key: 'site.application-url', type: 'URL', value: 'https://a.fr' }
const figures: ApiSetting = { ...base, key: 'site.key-figures', type: 'FIGURES', value: '[]' }

describe('validation des réglages', () => {
  it('borne les entiers', () => {
    expect(validateSetting(int, '5')).toBeNull()
    expect(validateSetting(int, '0')).toContain('minimale')
    expect(validateSetting(int, '21')).toContain('maximale')
    expect(validateSetting(int, 'abc')).toContain('entier')
  })

  it('exige un lien https', () => {
    expect(validateSetting(url, 'https://example.org/x')).toBeNull()
    expect(validateSetting(url, 'http://example.org')).not.toBeNull()
    expect(validateSetting(url, 'javascript:alert(1)')).not.toBeNull()
    expect(validateSetting(url, 'pas un lien')).not.toBeNull()
  })

  it('valide les chiffres clés', () => {
    expect(validateSetting(figures, '[]')).not.toBeNull()
    expect(validateSetting(figures, '[{"value":"90 %","label":"Succès","detail":""}]')).toBeNull()
    expect(validateSetting(figures, '[{"value":"","label":"Succès","detail":""}]')).not.toBeNull()
  })

  it('repère les réglages modifiés', () => {
    expect(changedKeys([int, url], { 'login.max-failures': '3' }).map((s) => s.key)).toEqual([
      'login.max-failures',
    ])
    expect(changedKeys([int], { 'login.max-failures': ' 5 ' })).toEqual([])
  })
})

describe('partenaires', () => {
  const setting = {
    key: 'site.partners',
    type: 'PARTNERS',
    value: '',
    min: null,
    max: null,
  } as never

  it('accepte une clé d’image ou une URL https', () => {
    expect(
      validateSetting(
        setting,
        '[{"name":"A","logo":"franceTravail"},{"name":"B","logo":"https://x.fr/b.png"}]',
      ),
    ).toBeNull()
  })

  it('refuse un logo non sûr, un nom vide ou une liste vide', () => {
    expect(validateSetting(setting, '[{"name":"A","logo":"http://x.fr/b.png"}]')).not.toBeNull()
    expect(validateSetting(setting, '[{"name":" ","logo":"yogosha"}]')).not.toBeNull()
    expect(validateSetting(setting, '[]')).not.toBeNull()
  })
})

describe('réglages du site', () => {
  const base2 = { group: 'site', defaultValue: '', value: '' }

  it('valide texte, booléen et décimal', () => {
    const text: ApiSetting = { ...base2, key: 'site.name', type: 'TEXT', min: null, max: 5 }
    const bool: ApiSetting = {
      ...base2,
      key: 'site.maintenance',
      type: 'BOOL',
      min: null,
      max: null,
    }
    const decimal: ApiSetting = {
      ...base2,
      key: 'site.latitude',
      type: 'DECIMAL',
      min: -90,
      max: 90,
    }

    expect(validateSetting(text, 'abcdef')).not.toBeNull()
    expect(validateSetting(text, 'abc')).toBeNull()
    expect(validateSetting(bool, 'true')).toBeNull()
    expect(validateSetting(bool, 'oui')).not.toBeNull()
    expect(validateSetting(decimal, '48.79')).toBeNull()
    expect(validateSetting(decimal, '95')).not.toBeNull()
    expect(validateSetting(decimal, 'abc')).not.toBeNull()
  })
})
