import { cx } from '@/lib/cx'

export type ButtonVariant = 'primary' | 'secondary' | 'dark'
export type ButtonSize = 'lg' | 'md' | 'sm'

const base =
  'inline-flex min-h-11 items-center justify-center rounded-full font-bold no-underline cursor-pointer'

// Complete static class strings so Tailwind's scanner sees every one.
const variantColors: Record<ButtonVariant, string> = {
  primary: 'bg-coral text-ink hover:text-ink',
  secondary: 'bg-white text-ink border-[3px] border-ink hover:text-ink',
  dark: 'bg-ink text-white hover:text-white',
}

// Secondary has the 3px border, so its padding is 2px less per side than primary.
const sizes: Record<ButtonVariant, Record<ButtonSize, string>> = {
  primary: {
    lg: 'text-[18px] px-[26px] py-[15px] shadow-pop-md',
    md: 'text-[17px] px-6 py-3.5 shadow-pop-sm',
    sm: 'text-base px-[18px] py-2.5 shadow-pop-sm',
  },
  secondary: {
    lg: 'text-[18px] px-6 py-[13px]',
    md: 'text-[17px] px-[22px] py-3',
    sm: 'text-base px-4 py-2',
  },
  // The CtaBand trial button: primary padding, no shadow.
  dark: {
    lg: 'text-[18px] px-[26px] py-[15px]',
    md: 'text-[17px] px-6 py-3.5',
    sm: 'text-base px-[18px] py-2.5',
  },
}

export interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
}

/** Class string for a button-looking element. Pure, so it is unit-tested and reusable for non-Button elements. */
export function buttonClasses({ variant = 'primary', size = 'md' }: ButtonStyleOptions = {}): string {
  return cx(base, variantColors[variant], sizes[variant][size])
}
