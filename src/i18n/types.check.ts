import { useTranslations } from 'next-intl'

/**
 * AC23: compile-time check only (never called). If `Messages` were not typed,
 * the directive below would be an unused `@ts-expect-error` and typecheck would fail.
 */
export function useTypeCheck(): void {
  const t = useTranslations()
  // @ts-expect-error AC23: an unknown message key must not typecheck
  t('header.doesNotExist')
}
