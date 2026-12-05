import { describe, expect, it } from 'vitest'
import { documentTitle } from './use-document-title'

describe('documentTitle', () => {
  it('puts the page before the app name', () => {
    expect(documentTitle('Inicio')).toBe('Inicio - Vault Task')
  })

  it('shows only the app name when there is no page title', () => {
    expect(documentTitle('  ')).toBe('Vault Task')
  })
})
