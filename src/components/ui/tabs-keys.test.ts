import { describe, expect, it } from 'vitest'
import { nextTabIndex } from './tabs-keys'

describe('nextTabIndex', () => {
  it.each([
    [0, 4, 'ArrowRight', 1],
    [3, 4, 'ArrowRight', 0],
    [0, 4, 'ArrowLeft', 3],
    [1, 4, 'ArrowDown', 2],
    [1, 4, 'ArrowUp', 0],
    [2, 4, 'Home', 0],
    [1, 4, 'End', 3],
    [0, 1, 'ArrowRight', 0],
  ] as const)('AC11: (%i, %i, %s) -> %i', (current, count, key, expected) => {
    expect(nextTabIndex(current, count, key)).toBe(expected)
  })

  it.each([
    [1, 4, 'Enter'],
    [0, 4, 'a'],
    [0, 4, ' '],
  ] as const)('AC11: (%i, %i, %j) -> null', (current, count, key) => {
    expect(nextTabIndex(current, count, key)).toBeNull()
  })
})
