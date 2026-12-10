import { describe, expect, it } from 'vitest'
import { buttonClasses } from './button-styles'

describe('buttonClasses', () => {
  it('AC4: primary lg is coral with the 5px hard shadow', () => {
    const c = buttonClasses({ variant: 'primary', size: 'lg' }).split(' ')
    expect(c).toEqual(expect.arrayContaining(['bg-coral', 'text-ink', 'shadow-pop-md', 'rounded-full', 'font-bold']))
  })

  it('AC4: primary md and sm use the 4px shadow', () => {
    for (const size of ['md', 'sm'] as const) {
      expect(buttonClasses({ variant: 'primary', size }).split(' ')).toContain('shadow-pop-sm')
    }
  })

  it('AC4: secondary is white with a 3px ink border and no shadow', () => {
    const c = buttonClasses({ variant: 'secondary', size: 'md' }).split(' ')
    expect(c).toEqual(expect.arrayContaining(['bg-white', 'text-ink', 'border-[3px]', 'border-ink']))
    expect(c.some((x) => x.startsWith('shadow-'))).toBe(false)
  })

  it('AC4: dark is ink with white text', () => {
    const c = buttonClasses({ variant: 'dark', size: 'md' }).split(' ')
    expect(c).toEqual(expect.arrayContaining(['bg-ink', 'text-white']))
  })

  it('AC4: every variant keeps its text colour on hover', () => {
    expect(buttonClasses({ variant: 'primary', size: 'md' })).toContain('hover:text-ink')
    expect(buttonClasses({ variant: 'secondary', size: 'md' })).toContain('hover:text-ink')
    expect(buttonClasses({ variant: 'dark', size: 'md' })).toContain('hover:text-white')
  })

  it('AC4: every button has a 44px minimum height', () => {
    expect(buttonClasses({ variant: 'primary', size: 'sm' })).toContain('min-h-11')
  })
})
