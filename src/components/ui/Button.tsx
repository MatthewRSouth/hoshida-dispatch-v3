import type { MouseEventHandler, ReactNode } from 'react'
import { Link } from '@/i18n/navigation'
import { cx } from '@/lib/cx'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './button-styles'

interface ButtonBaseProps {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
}

interface ButtonAsLinkProps extends ButtonBaseProps {
  /** Internal path; next-intl adds the locale prefix. */
  href: string
  type?: never
  onClick?: never
}

interface ButtonAsButtonProps extends ButtonBaseProps {
  href?: undefined
  type?: 'button' | 'submit'
  onClick?: MouseEventHandler<HTMLButtonElement>
}

export type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps

/** Pill button. Renders a locale-aware link with `href`, otherwise a `<button>`. */
export function Button(props: ButtonProps) {
  const { variant, size, className, children } = props
  const classes = cx(buttonClasses({ variant, size }), className)

  if (props.href !== undefined) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    )
  }
  return (
    <button type={props.type ?? 'button'} onClick={props.onClick} className={classes}>
      {children}
    </button>
  )
}
