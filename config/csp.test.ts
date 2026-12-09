import { describe, expect, it } from 'vitest'
import { CSP_DIRECTIVES } from './csp.ts'

describe('CSP', () => {
  it('blocks all network access', () => {
    expect(CSP_DIRECTIVES['connect-src']).toBe("'none'")
    expect(CSP_DIRECTIVES['form-action']).toBe("'none'")
    expect(CSP_DIRECTIVES['base-uri']).toBe("'none'")
  })
  it('disallows inline scripts and eval', () => {
    expect(CSP_DIRECTIVES['script-src']).not.toContain('unsafe-inline')
    expect(CSP_DIRECTIVES['script-src']).not.toMatch(/'unsafe-eval'/u)
  })
  it('enforces Trusted Types with named policies only', () => {
    expect(CSP_DIRECTIVES['require-trusted-types-for']).toBe("'script'")
    expect(CSP_DIRECTIVES['trusted-types']).toBe('vault-tasks-sw vault-tasks-worker default')
  })
})
