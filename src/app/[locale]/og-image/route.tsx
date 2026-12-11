import { ImageResponse } from 'next/og'
import { hasLocale } from 'next-intl'
import { routing, type Locale } from '@/i18n/routing'
import { OG_IMAGE_SIZE } from '@/lib/metadata'
import { loadOgFont, ogColors } from '@/lib/og-theme'
import en from '../../../../messages/en.json'
import ja from '../../../../messages/ja.json'

// Messages are read directly: next-intl's request config needs root params, which
// route handlers don't get while their static params are collected.
const metaByLocale: Record<Locale, typeof ja.meta> = { ja: ja.meta, en: en.meta }

async function metaFor(params: Promise<{ locale: string }>): Promise<typeof ja.meta> {
  const { locale } = await params
  return metaByLocale[hasLocale(routing.locales, locale) ? locale : routing.defaultLocale]
}

// Built once per locale at build time (the Google Fonts fetch happens then, not per request).
export const dynamic = 'force-static'

export function generateStaticParams(): { locale: string }[] {
  return routing.locales.map((locale) => ({ locale }))
}

/**
 * Share image (1200×630) in the Sunny Pop style: cream ground, sun, ink card with a hard shadow.
 * A route handler rather than `opengraph-image.tsx`: that file convention only reaches pages in its
 * own segment, and each page's `openGraph` replaces it. `pageMetadata()` links here instead.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }): Promise<Response> {
  const { siteName, orgName, ogTagline: tagline, ogSub: sub } = await metaFor(params)

  const font = await loadOgFont(`${siteName}${orgName}${tagline}${sub}`)
  const fonts = font ? [{ name: 'Zen Maru Gothic', data: font, weight: 700 as const, style: 'normal' as const }] : []

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: ogColors.cream,
          fontFamily: font ? 'Zen Maru Gothic' : 'sans-serif',
          color: ogColors.ink,
        }}
      >
        <div style={{ position: 'absolute', top: -120, right: -80, width: 420, height: 420, borderRadius: 9999, background: ogColors.sun, border: `8px solid ${ogColors.ink}` }} />
        <div style={{ position: 'absolute', bottom: -90, left: -60, width: 260, height: 260, borderRadius: 9999, background: ogColors.coral, border: `8px solid ${ogColors.ink}` }} />
        <div style={{ position: 'absolute', bottom: 70, right: 90, width: 90, height: 90, borderRadius: 9999, background: ogColors.mint, border: `6px solid ${ogColors.ink}` }} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            margin: 'auto',
            width: 940,
            padding: '56px 64px',
            background: ogColors.sky,
            border: `8px solid ${ogColors.ink}`,
            borderRadius: 48,
            boxShadow: `0 14px 0 ${ogColors.ink}`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 72, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{siteName}</span>
            {orgName !== siteName ? <span style={{ fontSize: 34, color: ogColors.inkSoft }}>{orgName}</span> : null}
          </div>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              marginTop: 28,
              padding: '10px 28px',
              background: ogColors.sunDeep,
              border: `5px solid ${ogColors.ink}`,
              borderRadius: 9999,
              fontSize: 32,
              whiteSpace: 'nowrap',
            }}
          >
            {tagline}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 30, lineHeight: 1.5, color: ogColors.inkSoft }}>{sub}</div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE, fonts },
  )
}
