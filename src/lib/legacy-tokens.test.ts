import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(tsx?|css)$/.test(name) && name !== 'globals.css' ? [path] : []
  })
}

describe('legacy tokens and raw hex', () => {
  it('AC24/AC7: no old-site classes or raw hex (3 or 6 digits) outside globals.css, in src/app and src/components', () => {
    const pattern = /indigo|terra|cream-dark|cream-deeper|text-muted|font-serif|max-w-site|#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/
    const offenders = [...sourceFiles('src/app'), ...sourceFiles('src/components')].filter((file) => pattern.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})
