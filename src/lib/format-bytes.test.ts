import { describe, expect, it } from 'vitest'
import { formatBytes } from './format-bytes'

describe('formatBytes', () => {
  it('formats sizes with the right unit', () => {
    expect(formatBytes(512, 'en-US')).toBe('512 B')
    expect(formatBytes(1536, 'en-US')).toBe('1.5 KB')
    expect(formatBytes(25 * 1024 * 1024, 'es-ES')).toBe('25 MB')
    expect(formatBytes(1_288_490_189, 'es-ES')).toBe('1,2 GB')
  })
})
