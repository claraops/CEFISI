/** Même règle que le back (PasswordResetService) : 12 caractères minimum, une minuscule, une majuscule, un chiffre. */
export const passwordRules = [
  { key: 'length', label: '12 caractères minimum', test: (p: string) => p.length >= 12 },
  { key: 'lower', label: 'Une lettre minuscule', test: (p: string) => /\p{Ll}/u.test(p) },
  { key: 'upper', label: 'Une lettre majuscule', test: (p: string) => /\p{Lu}/u.test(p) },
  { key: 'digit', label: 'Un chiffre', test: (p: string) => /\d/.test(p) },
] as const

export function passwordScore(password: string) {
  return passwordRules.filter((rule) => rule.test(password)).length
}

export const isStrongPassword = (password: string) => passwordScore(password) === passwordRules.length
