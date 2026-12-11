import { describe, expect, it, vi } from 'vitest'
import {
  submitContact,
  type ContactDeps,
  type ContactRequest,
  type LimitOutcome,
  type SendOutcome,
  type VerifyOutcome,
} from '@/lib/contact-pipeline'
import { issueFormToken } from '@/lib/form-token'

const secret = 'pipeline-secret'
const NOW = 1_800_000_000_000

interface Setup {
  ip?: LimitOutcome
  email?: LimitOutcome
  global?: LimitOutcome
  verify?: VerifyOutcome
  send?: SendOutcome
}

function setup({ ip = 'ok', email = 'ok', global = 'ok', verify = 'ok', send = 'sent' }: Setup = {}) {
  const deps = {
    limiter: {
      checkIp: vi.fn(async () => ip),
      checkEmail: vi.fn(async () => email),
      checkGlobal: vi.fn(async () => global),
    },
    verifier: { verify: vi.fn(async () => verify) },
    mailer: { send: vi.fn(async () => send) },
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
    formSecret: secret,
    now: () => NOW,
  } satisfies ContactDeps
  return deps
}

function request(overrides: Partial<ContactRequest> = {}): ContactRequest {
  return {
    fields: {
      type: 'pricing',
      locale: 'en',
      school: 'Sunny School',
      name: 'Hana',
      email: 'Hana@Example.com',
      phone: '090-0000-0000',
      message: 'Private message body',
      agree: 'on',
    },
    honeypot: '',
    formToken: issueFormToken(secret, NOW - 10_000),
    turnstileToken: 'turnstile-token',
    ip: '203.0.113.9',
    requestId: '00000000-0000-4000-8000-000000000000',
    ...overrides,
  }
}

describe('submitContact', () => {
  it('sends a valid submission and reports success', async () => {
    const deps = setup()
    expect(await submitContact(request(), deps)).toEqual({ ok: true })
    expect(deps.verifier.verify).toHaveBeenCalledWith('turnstile-token', '203.0.113.9', request().requestId)
    expect(deps.limiter.checkEmail).toHaveBeenCalledWith('hana@example.com')
    expect(deps.mailer.send).toHaveBeenCalledOnce()
  })

  it('checks the IP limit before anything else', async () => {
    const deps = setup({ ip: 'limited' })
    expect(await submitContact(request(), deps)).toEqual({ ok: false, code: 'unavailable' })
    expect(deps.verifier.verify).not.toHaveBeenCalled()
    expect(deps.mailer.send).not.toHaveBeenCalled()
  })

  it('fails open when the IP or email limit store is down', async () => {
    const deps = setup({ ip: 'unavailable', email: 'unavailable' })
    expect(await submitContact(request(), deps)).toEqual({ ok: true })
    expect(deps.logger.error).toHaveBeenCalledWith('contact.rate_limit_unavailable', expect.objectContaining({ failOpen: true }))
  })

  it('fails closed when the global cap is reached or its store is down', async () => {
    for (const global of ['limited', 'unavailable'] as const) {
      const deps = setup({ global })
      expect(await submitContact(request(), deps)).toEqual({ ok: false, code: 'unavailable' })
      expect(deps.mailer.send).not.toHaveBeenCalled()
    }
  })

  it('limits per address', async () => {
    const deps = setup({ email: 'limited' })
    expect(await submitContact(request(), deps)).toEqual({ ok: false, code: 'unavailable' })
    expect(deps.mailer.send).not.toHaveBeenCalled()
  })

  it('refuses a missing or failed Turnstile token before the honeypot and zod', async () => {
    const missing = setup()
    expect(await submitContact(request({ turnstileToken: undefined, honeypot: 'bot' }), missing)).toEqual({
      ok: false,
      code: 'verification_failed',
    })
    expect(missing.verifier.verify).not.toHaveBeenCalled()

    const failed = setup({ verify: 'failed' })
    expect(await submitContact(request({ fields: {} }), failed)).toEqual({ ok: false, code: 'verification_failed' })
    expect(failed.mailer.send).not.toHaveBeenCalled()

    const down = setup({ verify: 'unavailable' })
    expect(await submitContact(request(), down)).toEqual({ ok: false, code: 'unavailable' })
  })

  it('gives bots a fake success: filled honeypot, too fast, forged token', async () => {
    for (const overrides of [
      { honeypot: 'http://spam.example' },
      { formToken: issueFormToken(secret, NOW - 1000) },
      { formToken: issueFormToken('other-secret', NOW - 10_000) },
      { formToken: undefined },
    ]) {
      const deps = setup()
      expect(await submitContact(request(overrides), deps)).toEqual({ ok: true })
      expect(deps.mailer.send).not.toHaveBeenCalled()
      expect(deps.limiter.checkGlobal).not.toHaveBeenCalled()
    }
  })

  it('returns field errors for invalid input and sends nothing', async () => {
    const deps = setup()
    const result = await submitContact(request({ fields: { type: 'trial', locale: 'ja', email: 'x' } }), deps)
    expect(result).toEqual({
      ok: false,
      code: 'invalid',
      fieldErrors: { school: 'required', name: 'required', email: 'invalid', agree: 'required' },
    })
    expect(deps.limiter.checkEmail).not.toHaveBeenCalled()
    expect(deps.mailer.send).not.toHaveBeenCalled()
  })

  it('reports a failed send as unavailable', async () => {
    expect(await submitContact(request(), setup({ send: 'failed' }))).toEqual({ ok: false, code: 'unavailable' })
  })

  it('gives a double submit of the same render and content the same idempotency key', async () => {
    const deps = setup()
    const sameRequest = request()
    await submitContact(sameRequest, deps)
    await submitContact({ ...sameRequest, requestId: 'another' }, deps)
    const keys = deps.mailer.send.mock.calls.map((call) => (call as unknown[])[1])
    expect(keys[0]).toEqual(expect.objectContaining({ idempotencyKey: expect.any(String) }))
    expect((keys[0] as { idempotencyKey: string }).idempotencyKey).toBe((keys[1] as { idempotencyKey: string }).idempotencyKey)
  })

  it('never logs the message, email, phone or IP', async () => {
    const deps = setup()
    await submitContact(request(), deps)
    await submitContact(request({ honeypot: 'x' }), setup())
    await submitContact(request(), setup({ ip: 'limited' }))
    const logged = JSON.stringify([deps.logger.info.mock.calls, deps.logger.warn.mock.calls, deps.logger.error.mock.calls])
    for (const secretValue of ['Private message body', 'hana@example.com', 'Hana@Example.com', '090-0000-0000', '203.0.113.9']) {
      expect(logged).not.toContain(secretValue)
    }
  })
})
