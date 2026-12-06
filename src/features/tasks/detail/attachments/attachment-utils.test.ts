import { describe, expect, it } from 'vitest'
import { canOpen, isImage } from './attachment-utils'

describe('attachment helpers', () => {
  it('only previews raster images', () => {
    expect(isImage('image/png')).toBe(true)
    expect(isImage('image/svg+xml')).toBe(false)
    expect(isImage('application/pdf')).toBe(false)
  })

  it('only opens types that cannot run code in the app', () => {
    expect(canOpen('application/pdf')).toBe(true)
    expect(canOpen('text/plain')).toBe(true)
    expect(canOpen('video/mp4')).toBe(true)
    expect(canOpen('text/html')).toBe(false)
    expect(canOpen('image/svg+xml')).toBe(false)
    expect(canOpen('')).toBe(false)
  })
})
