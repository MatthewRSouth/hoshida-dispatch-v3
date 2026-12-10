import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['ja', 'en'],
  defaultLocale: 'ja',
  // Japanese lives at "/", English at "/en".
  localePrefix: 'as-needed',
  // "/" is always Japanese: no Accept-Language redirect, no NEXT_LOCALE cookie.
  localeDetection: false,
  localeCookie: false,
})

export type Locale = (typeof routing.locales)[number]
