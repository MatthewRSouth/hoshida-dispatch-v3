import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { loadOgFont, ogColorTokens, ogColors } from '@/lib/og-theme'

const globals = readFileSync('src/app/globals.css', 'utf8')

describe('ogColors', () => {
  it('match the @theme tokens in globals.css', () => {
    for (const [name, token] of Object.entries(ogColorTokens)) {
      const declared = globals.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`))?.[1]
      expect(declared?.toLowerCase(), token).toBe(ogColors[name as keyof typeof ogColors])
    }
  })
})

describe('loadOgFont', () => {
  const css = "@font-face { src: url(https://fonts.gstatic.com/x.ttf) format('truetype'); }"

  it('fetches the subset CSS, then the TrueType file', async () => {
    const font = new ArrayBuffer(4)
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(css))
      .mockResolvedValueOnce(new Response(font))
    const result = await loadOgFont('星田', fetcher)
    expect(result?.byteLength).toBe(4)
    expect(fetcher.mock.calls[0][0]).toContain(`text=${encodeURIComponent('星田')}`)
    expect(fetcher.mock.calls[1][0]).toBe('https://fonts.gstatic.com/x.ttf')
  })

  it('returns null when Google Fonts fails or the network throws', async () => {
    expect(await loadOgFont('a', vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 500 })))).toBeNull()
    expect(await loadOgFont('a', vi.fn<typeof fetch>().mockResolvedValue(new Response('no font here')))).toBeNull()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await loadOgFont('a', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')))).toBeNull()
    warn.mockRestore()
  })
})
