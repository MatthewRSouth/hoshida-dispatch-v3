import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Zen_Maru_Gothic } from 'next/font/google'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { locale as localeParam } from 'next/root-params'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileCtaBar } from '@/components/layout/MobileCtaBar'
import { SkipLink } from '@/components/layout/SkipLink'
import { routing } from '@/i18n/routing'
import { env } from '@/lib/env'
import '../globals.css'

const zenMaru = Zen_Maru_Gothic({
  weight: ['500', '700'],
  subsets: ['latin'],
  display: 'swap',
  // Zen Maru Gothic ships ~45 Japanese slices per weight; load only the ones a page uses.
  preload: false,
  variable: '--font-zen-maru',
})

export function generateStaticParams(): { locale: string }[] {
  return routing.locales.map((locale) => ({ locale }))
}

/** Makes the relative canonical and hreflang URLs in page metadata absolute. */
export function generateMetadata(): Metadata {
  return { metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL) }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Every page renders per request: the CSP nonce set in proxy.ts only works
  // on dynamic pages (docs/decisions/0001).
  await connection()

  const locale = await localeParam()
  if (!hasLocale(routing.locales, locale)) notFound()

  return (
    <html lang={locale} className={zenMaru.variable}>
      <body>
        <NextIntlClientProvider>
          <SkipLink />
          <Header />
          <main id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
          <MobileCtaBar />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
