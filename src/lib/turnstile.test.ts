import { describe, expect, it, vi } from 'vitest'
import { SITEVERIFY_URL, createTurnstileVerifier, hostnamesFor, isTestSecret } from '@/lib/turnstile'

function fakeFetch(body: unknown, status = 200) {
  return vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }))
}

const hostnames = hostnamesFor('https://hoshidadispatch.com')
const good = { success: true, hostname: 'hoshidadispatch.com', action: 'contact' }

describe('createTurnstileVerifier', () => {
  it('posts secret, token, IP and idempotency key to Siteverify', async () => {
    const fetchFn = fakeFetch(good)
    const verifier = createTurnstileVerifier({ secret: 'real', hostnames, fetchFn })
    expect(await verifier.verify('tok', '1.2.3.4', 'req-1')).toBe('ok')
    const [url, init] = fetchFn.mock.calls[0]
    expect(url).toBe(SITEVERIFY_URL)
    const body = new URLSearchParams(String(init?.body))
    expect(Object.fromEntries(body)).toEqual({
      secret: 'real',
      response: 'tok',
      idempotency_key: 'req-1',
      remoteip: '1.2.3.4',
    })
  })

  it('fails on success: false, another hostname or another action', async () => {
    for (const body of [
      { ...good, success: false },
      { ...good, hostname: 'evil.example' },
      { ...good, action: 'login' },
      {},
    ]) {
      const verifier = createTurnstileVerifier({ secret: 'real', hostnames, fetchFn: fakeFetch(body) })
      expect(await verifier.verify('tok', '1.2.3.4', 'r'), JSON.stringify(body)).toBe('failed')
    }
  })

  it('accepts the www hostname', async () => {
    const verifier = createTurnstileVerifier({
      secret: 'real',
      hostnames,
      fetchFn: fakeFetch({ ...good, hostname: 'www.hoshidadispatch.com' }),
    })
    expect(await verifier.verify('tok', '1.2.3.4', 'r')).toBe('ok')
  })

  it('is unavailable when Cloudflare errors or the network fails', async () => {
    const down = createTurnstileVerifier({ secret: 'real', hostnames, fetchFn: fakeFetch({}, 500) })
    expect(await down.verify('tok', 'unknown', 'r')).toBe('unavailable')
    const broken = createTurnstileVerifier({
      secret: 'real',
      hostnames,
      fetchFn: vi.fn<typeof fetch>(async () => {
        throw new Error('network')
      }),
    })
    expect(await broken.verify('tok', 'unknown', 'r')).toBe('unavailable')
  })

  it("skips hostname and action checks only for Cloudflare's test secrets", async () => {
    expect(isTestSecret('1x0000000000000000000000000000000AA')).toBe(true)
    expect(isTestSecret('0x4AAAAAAA-real')).toBe(false)
    const verifier = createTurnstileVerifier({
      secret: '1x0000000000000000000000000000000AA',
      hostnames,
      fetchFn: fakeFetch({ success: true, hostname: 'example.com' }),
    })
    expect(await verifier.verify('tok', 'unknown', 'r')).toBe('ok')
  })
})
