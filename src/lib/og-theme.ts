/**
 * Sunny Pop colours for the generated share image. `next/og` cannot read CSS variables,
 * so these mirror the `@theme` tokens in `src/app/globals.css`; a unit test keeps them in step.
 */
export const ogColors = {
  cream: '#fff8e7',
  sun: '#ffe27a',
  sunDeep: '#ffd66b',
  ink: '#23264a',
  inkSoft: '#4a4e72',
  coral: '#ff7a59',
  sky: '#ddf1ff',
  mint: '#ddf6ea',
} as const

/** Token name in globals.css for each colour above. */
export const ogColorTokens: Record<keyof typeof ogColors, string> = {
  cream: '--color-cream',
  sun: '--color-sun',
  sunDeep: '--color-sun-deep',
  ink: '--color-ink',
  inkSoft: '--color-ink-soft',
  coral: '--color-coral',
  sky: '--color-sky',
  mint: '--color-mint',
}


/**
 * Loads Zen Maru Gothic (700) from Google Fonts, subset to `text`, as TrueType for `next/og`.
 * Returns null on any failure so the image still renders (with the fallback font).
 */
export async function loadOgFont(text: string, fetcher: typeof fetch = fetch): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@700&text=${encodeURIComponent(text)}`
    const cssResponse = await fetcher(cssUrl)
    if (!cssResponse.ok) return null
    const css = await cssResponse.text()
    const fontUrl = css.match(/src: url\((https:\/\/[^)]+)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!fontUrl) return null
    const fontResponse = await fetcher(fontUrl)
    return fontResponse.ok ? await fontResponse.arrayBuffer() : null
  } catch (error) {
    console.warn('og-image: font load failed, using the fallback font', error instanceof Error ? error.message : 'unknown')
    return null
  }
}
