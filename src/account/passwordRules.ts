export type PasswordRuleId =
  | 'length'
  | 'uppercase'
  | 'number'
  | 'symbol'

export type PasswordRule = {
  id: PasswordRuleId
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: 'Cel puțin 8 caractere',
    test: (v) => v.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'O literă mare (A–Z)',
    test: (v) => /[A-ZĂÂÎȘȚ]/.test(v),
  },
  {
    id: 'number',
    label: 'O cifră (0–9)',
    test: (v) => /\d/.test(v),
  },
  {
    id: 'symbol',
    label: 'Un simbol (!@#$…)',
    test: (v) => /[^A-Za-zĂÂÎȘȚăâîșț0-9\s]/.test(v),
  },
]

export type PasswordStrength = {
  met: Record<PasswordRuleId, boolean>
  score: number
  total: number
  label: 'Prea slabă' | 'Slabă' | 'Acceptabilă' | 'Puternică' | 'Foarte puternică'
  isValid: boolean
}

export function evaluatePassword(value: string): PasswordStrength {
  const met = {} as Record<PasswordRuleId, boolean>
  let score = 0
  for (const rule of PASSWORD_RULES) {
    const ok = value.length > 0 && rule.test(value)
    met[rule.id] = ok
    if (ok) score += 1
  }

  const total = PASSWORD_RULES.length
  let label: PasswordStrength['label'] = 'Prea slabă'
  if (score === 1) label = 'Slabă'
  else if (score === 2) label = 'Acceptabilă'
  else if (score === 3) label = 'Puternică'
  else if (score >= 4) label = 'Foarte puternică'

  return {
    met,
    score,
    total,
    label,
    isValid: score >= total,
  }
}

export function passwordErrorMessage(value: string): string | null {
  const { isValid, met } = evaluatePassword(value)
  if (isValid) return null
  if (!value) return 'Introdu o parolă.'
  const missing = PASSWORD_RULES.filter((r) => !met[r.id]).map((r) => r.label)
  return `Parola trebuie să includă: ${missing.join(', ').toLowerCase()}.`
}
