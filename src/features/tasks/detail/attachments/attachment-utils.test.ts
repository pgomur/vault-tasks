import { describe, expect, it } from 'vitest'
import { canOpen, formatBytes, isImage } from './attachment-utils'

describe('attachment helpers', () => {
  it('formats sizes with the right unit', () => {
    expect(formatBytes(512, 'en-US')).toBe('512 B')
    expect(formatBytes(1536, 'en-US')).toBe('1.5 KB')
    expect(formatBytes(25 * 1024 * 1024, 'es-ES')).toBe('25 MB')
    expect(formatBytes(1_288_490_189, 'es-ES')).toBe('1,2 GB')
  })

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
