import { describe, expect, it } from 'vitest'
import { ALLOWED_INLINE_HTML, allowInlineHtml } from './trusted-types'

describe('default Trusted Types policy', () => {
  it('allows only the exact inline styles shipped by Radix', () => {
    for (const html of ALLOWED_INLINE_HTML) {
      expect(allowInlineHtml(html)).toBe(html)
    }
  })

  it('rejects any other markup', () => {
    expect(() => allowInlineHtml('<img src=x onerror=alert(1)>')).toThrow(TypeError)
    expect(() => allowInlineHtml('')).toThrow(TypeError)
  })
})
