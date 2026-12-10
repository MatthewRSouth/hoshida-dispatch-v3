/**
 * Keyboard handling for the ARIA tabs pattern (automatic activation).
 * Returns the index to move to, or null when the key is not a tab-navigation key.
 */
export function nextTabIndex(current: number, count: number, key: string): number | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}
