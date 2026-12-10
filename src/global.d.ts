import type { routing } from '@/i18n/routing'
import type ja from '../messages/ja.json'

/**
 * `typeof ja` with arrays collapsed to `never`. next-intl's key type recurses
 * into array members (`Function.prototype: any`), which widens every key to
 * `string` and would make `t('header.doesNotExist')` compile. Arrays are read
 * with `t.raw(key)` and cast to a local interface instead (CLAUDE.md).
 */
type WithoutArrays<T> = T extends readonly unknown[]
  ? never
  : T extends object
    ? { [K in keyof T]: WithoutArrays<T[K]> }
    : T

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: WithoutArrays<typeof ja>
  }
}
