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

describe('src/app legacy tokens', () => {
  it('AC24: no old-site classes or raw hex outside globals.css', () => {
    const pattern = /indigo|terra|cream-dark|cream-deeper|text-muted|font-serif|max-w-site|#[0-9A-Fa-f]{6}/
    const offenders = sourceFiles('src/app').filter((file) => pattern.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})
