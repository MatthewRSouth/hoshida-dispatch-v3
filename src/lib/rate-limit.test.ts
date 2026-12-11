import { describe, expect, it } from 'vitest'
import { createMemoryLimiter, limitKey } from '@/lib/rate-limit'

describe('createMemoryLimiter', () => {
  it('allows 5 posts per IP in 10 minutes, then limits; the window slides', async () => {
    let now = 0
    const limiter = createMemoryLimiter(() => now)
    for (let i = 0; i < 5; i += 1) expect(await limiter.checkIp('1.1.1.1')).toBe('ok')
    expect(await limiter.checkIp('1.1.1.1')).toBe('limited')
    expect(await limiter.checkIp('2.2.2.2')).toBe('ok')
    now = 10 * 60_000
    expect(await limiter.checkIp('1.1.1.1')).toBe('ok')
  })

  it('caps an IP at 20 a day even when spread out', async () => {
    let now = 0
    const limiter = createMemoryLimiter(() => now)
    for (let i = 0; i < 20; i += 1) {
      expect(await limiter.checkIp('1.1.1.1')).toBe('ok')
      now += 11 * 60_000
    }
    expect(await limiter.checkIp('1.1.1.1')).toBe('limited')
  })

  it('allows 3 per address per hour and 200 in total per day', async () => {
    const limiter = createMemoryLimiter(() => 0)
    for (let i = 0; i < 3; i += 1) expect(await limiter.checkEmail('a@example.com')).toBe('ok')
    expect(await limiter.checkEmail('a@example.com')).toBe('limited')
    for (let i = 0; i < 200; i += 1) expect(await limiter.checkGlobal()).toBe('ok')
    expect(await limiter.checkGlobal()).toBe('limited')
  })
})

describe('limitKey', () => {
  it('never contains the raw value and is stable per secret', () => {
    const key = limitKey('email', 'a@example.com', 's')
    expect(key).not.toContain('example')
    expect(key).toBe(limitKey('email', 'a@example.com', 's'))
    expect(key).not.toBe(limitKey('email', 'a@example.com', 't'))
  })
})
