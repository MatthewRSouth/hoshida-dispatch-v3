import { describe, expect, it } from 'vitest'
import { parseEnv } from '@/lib/env.schema'

describe('parseEnv', () => {
  it('AC4: accepts a valid environment', () => {
    const env = parseEnv({ NEXT_PUBLIC_SITE_URL: 'https://hoshidadispatch.com' })
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://hoshidadispatch.com')
  })

  it('AC4: treats empty optional vars (as in .env.example) as unset', () => {
    const env = parseEnv({ NEXT_PUBLIC_SITE_URL: 'http://localhost:3000', RESEND_API_KEY: '' })
    expect(env.RESEND_API_KEY).toBeUndefined()
  })

  it('AC4: throws naming the variable when NEXT_PUBLIC_SITE_URL is missing', () => {
    expect(() => parseEnv({})).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })

  it('AC4: throws when NEXT_PUBLIC_SITE_URL is not a URL', () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SITE_URL: 'not a url' })).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })

  it('AC4: rejects non-http(s) URL schemes', () => {
    expect(() => parseEnv({ NEXT_PUBLIC_SITE_URL: 'javascript:alert(1)' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })

  it('AC4: never puts a value in the error message', () => {
    const secret = 'super-secret-token-value-123'
    let message = ''
    try {
      parseEnv({
        NEXT_PUBLIC_SITE_URL: 'https://hoshidadispatch.com',
        UPSTASH_REDIS_REST_URL: secret,
      })
    } catch (error) {
      message = error instanceof Error ? error.message : String(error)
    }
    expect(message).toContain('UPSTASH_REDIS_REST_URL')
    expect(message).not.toContain(secret)

    try {
      parseEnv({ NEXT_PUBLIC_SITE_URL: secret })
    } catch (error) {
      message = error instanceof Error ? error.message : String(error)
    }
    expect(message).not.toContain(secret)
  })

  it('AC4: on Vercel Preview, falls back to the branch URL when unset', () => {
    const env = parseEnv({ VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'app-git-feat-x.vercel.app' })
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://app-git-feat-x.vercel.app')
  })

  it('AC4: an explicit NEXT_PUBLIC_SITE_URL wins on Preview', () => {
    const env = parseEnv({
      VERCEL_ENV: 'preview',
      VERCEL_BRANCH_URL: 'app-git-feat-x.vercel.app',
      NEXT_PUBLIC_SITE_URL: 'https://preview.example.com',
    })
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://preview.example.com')
  })

  it('AC4: production still fails when unset', () => {
    expect(() =>
      parseEnv({ VERCEL_ENV: 'production', VERCEL_BRANCH_URL: 'app-git-main.vercel.app' }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })
})

describe('parseEnv: CONTACT_FAKE_PROVIDERS', () => {
  const base = { NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' }

  it('accepts only "1" or unset', () => {
    expect(parseEnv({ ...base, CONTACT_FAKE_PROVIDERS: '1' }).CONTACT_FAKE_PROVIDERS).toBe('1')
    expect(parseEnv({ ...base, CONTACT_FAKE_PROVIDERS: '' }).CONTACT_FAKE_PROVIDERS).toBeUndefined()
    expect(() => parseEnv({ ...base, CONTACT_FAKE_PROVIDERS: 'true' })).toThrow(/CONTACT_FAKE_PROVIDERS/)
  })
})
