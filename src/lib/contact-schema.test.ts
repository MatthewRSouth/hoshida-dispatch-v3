import { describe, expect, it } from 'vitest'
import { contactLimits } from '@/lib/contact'
import { normaliseEmail, parseContact } from '@/lib/contact-schema'

const valid = {
  type: 'trial',
  locale: 'ja',
  school: 'テスト幼稚園',
  name: '星田 花子',
  email: 'hanako@example.com',
  agree: 'on',
}

describe('parseContact', () => {
  it('accepts the required fields and treats blank optional fields as not given', () => {
    const result = parseContact({ ...valid, phone: '  ', message: '' })
    expect(result).toEqual({ ok: true, data: expect.objectContaining({ school: 'テスト幼稚園', phone: undefined }) })
  })

  it('requires school, name, email and agreement', () => {
    const result = parseContact({ type: 'trial', locale: 'en', school: '', name: '   ' })
    expect(result).toEqual({
      ok: false,
      fieldErrors: { school: 'required', name: 'required', email: 'required', agree: 'required' },
    })
  })

  it('refuses an invalid email', () => {
    expect(parseContact({ ...valid, email: 'not-an-email' })).toEqual({ ok: false, fieldErrors: { email: 'invalid' } })
  })

  it('enforces every max length', () => {
    for (const [field, max] of Object.entries(contactLimits)) {
      const tooLong = field === 'email' ? `${'a'.repeat(max)}@example.com` : 'a'.repeat(max + 1)
      const result = parseContact({ ...valid, [field]: tooLong })
      expect(result.ok, field).toBe(false)
      if (!result.ok) expect(result.fieldErrors[field as keyof typeof contactLimits], field).toBe('tooLong')
    }
  })

  it('accepts values exactly at the limit', () => {
    expect(parseContact({ ...valid, school: 'a'.repeat(contactLimits.school), message: 'b'.repeat(contactLimits.message) }).ok).toBe(true)
  })

  it('refuses line breaks in single-line fields (email header injection)', () => {
    for (const field of ['school', 'name', 'phone', 'city', 'classes', 'preferred'] as const) {
      for (const breakChar of ['\r', '\n', ' ']) {
        const result = parseContact({ ...valid, [field]: `x${breakChar}Bcc: victim@example.com` })
        expect(result, `${field} ${JSON.stringify(breakChar)}`).toEqual({ ok: false, fieldErrors: { [field]: 'invalid' } })
      }
    }
    expect(parseContact({ ...valid, email: 'a@example.com\r\nBcc: b@example.com' }).ok).toBe(false)
  })

  it('keeps line breaks in the message, normalised to \\n, and strips other control characters', () => {
    const result = parseContact({ ...valid, school: 'A\u0000B\u0007', message: 'one\r\ntwo\u0008' })
    expect(result.ok && result.data.school).toBe('AB')
    expect(result.ok && result.data.message).toBe('one\ntwo')
  })

  it('refuses unknown types, locales and a forged agree value', () => {
    expect(parseContact({ ...valid, type: 'spam' }).ok).toBe(false)
    expect(parseContact({ ...valid, locale: 'fr' }).ok).toBe(false)
    expect(parseContact({ ...valid, agree: 'true' })).toEqual({ ok: false, fieldErrors: { agree: 'required' } })
  })

  it('never includes the input in its errors', () => {
    const result = parseContact({ ...valid, email: 'secret-value' })
    expect(JSON.stringify(result)).not.toContain('secret-value')
  })
})

describe('normaliseEmail', () => {
  it('lower-cases and trims', () => {
    expect(normaliseEmail('  Hanako@Example.COM ')).toBe('hanako@example.com')
  })
})
