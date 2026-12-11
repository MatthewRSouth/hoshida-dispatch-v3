import { describe, expect, it } from 'vitest'
import { MIN_FILL_MS, checkFormToken, issueFormToken } from '@/lib/form-token'

const secret = 'test-secret'
const t0 = 1_800_000_000_000

describe('form token', () => {
  it('passes after the minimum fill time', () => {
    expect(checkFormToken(issueFormToken(secret, t0), secret, t0 + MIN_FILL_MS)).toBe('ok')
  })

  it('flags a submission faster than 3 s, or from the future', () => {
    expect(checkFormToken(issueFormToken(secret, t0), secret, t0 + 2999)).toBe('too_fast')
    expect(checkFormToken(issueFormToken(secret, t0 + 60_000), secret, t0)).toBe('too_fast')
  })

  it('flags a token signed with another secret, a changed timestamp or garbage', () => {
    const token = issueFormToken(secret, t0)
    expect(checkFormToken(token, 'other', t0 + 10_000)).toBe('forged')
    expect(checkFormToken(token.replace(String(t0), String(t0 - 60_000)), secret, t0 + 10_000)).toBe('forged')
    expect(checkFormToken('', secret)).toBe('forged')
    expect(checkFormToken(undefined, secret)).toBe('forged')
    expect(checkFormToken('123.abc', secret)).toBe('forged')
  })
})
