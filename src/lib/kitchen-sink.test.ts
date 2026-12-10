import { describe, expect, it } from 'vitest'
import { isKitchenSinkEnabled } from './kitchen-sink'

describe('isKitchenSinkEnabled', () => {
  it('AC2: on in development', () => {
    expect(isKitchenSinkEnabled({ NODE_ENV: 'development' })).toBe(true)
  })

  it('AC2: on when ENABLE_KITCHEN_SINK=1', () => {
    expect(isKitchenSinkEnabled({ NODE_ENV: 'production', ENABLE_KITCHEN_SINK: '1' })).toBe(true)
  })

  it.each([undefined, '', 'true', '0', 'yes'])('AC2: off for ENABLE_KITCHEN_SINK=%j in production builds', (flag) => {
    expect(isKitchenSinkEnabled({ NODE_ENV: 'production', ENABLE_KITCHEN_SINK: flag })).toBe(false)
  })

  it('AC2: off with no variables at all', () => {
    expect(isKitchenSinkEnabled({})).toBe(false)
  })

  it('AC2: always off when VERCEL_ENV=production', () => {
    expect(isKitchenSinkEnabled({ VERCEL_ENV: 'production', ENABLE_KITCHEN_SINK: '1' })).toBe(false)
    expect(isKitchenSinkEnabled({ VERCEL_ENV: 'production', NODE_ENV: 'development' })).toBe(false)
  })

  it('AC2: on for Vercel preview with the flag', () => {
    expect(isKitchenSinkEnabled({ VERCEL_ENV: 'preview', NODE_ENV: 'production', ENABLE_KITCHEN_SINK: '1' })).toBe(true)
  })
})
