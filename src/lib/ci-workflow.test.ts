import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import pkg from '../../package.json'

const workflow = readFileSync('.github/workflows/ci.yml', 'utf8')

describe('CI workflow', () => {
  it('AC6: triggers on pull_request and on push to main and redesign', () => {
    expect(workflow).toMatch(/^on:\n {2}pull_request:\n {2}push:\n {4}branches: \[main, redesign\]/m)
  })

  it('AC6: has read-only permissions', () => {
    expect(workflow).toMatch(/^permissions:\n {2}contents: read$/m)
  })

  it('AC6: pins every action to a 40-character commit SHA', () => {
    const uses = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((match) => match[1])
    expect(uses.length).toBeGreaterThan(0)
    for (const ref of uses) expect(ref).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/)
  })

  it('AC6: runs the steps in order, with Playwright installing Chromium', () => {
    const order = [
      'npm ci',
      'npm audit --audit-level=high',
      'npm run lint',
      'npm run typecheck',
      'npm test',
      'npm run build',
      'npx playwright install --with-deps chromium',
      'npm run test:e2e',
    ].map((step) => workflow.indexOf(`run: ${step}`))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  it('AC6: uses a Node version that satisfies engines', () => {
    const major = Number(/node-version:\s*(\d+)/.exec(workflow)?.[1])
    const minimum = /(\d+)\.(\d+)/.exec(pkg.engines.node)
    expect(major).toBeGreaterThanOrEqual(Number(minimum?.[1]))
  })
})
