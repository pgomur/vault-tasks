import { describe, expect, it } from 'vitest'
import { en } from './en'
import { es } from './es'
import { detectLocale } from './locale'
import { validationMessage } from './validation'

function shape(value: unknown): unknown {
  if (typeof value === 'function') {
    return 'function'
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]))
  }
  return typeof value
}

describe('locale detection', () => {
  it('picks the first supported browser language', () => {
    expect(detectLocale(['es-ES', 'en-US'])).toBe('es')
    expect(detectLocale(['fr-FR', 'en-GB'])).toBe('en')
    expect(detectLocale(['es-419'])).toBe('es')
  })

  it('falls back to English for unsupported languages', () => {
    expect(detectLocale(['de-DE', 'ja'])).toBe('en')
    expect(detectLocale([])).toBe('en')
  })
})

describe('messages', () => {
  it('Spanish and English have exactly the same keys', () => {
    expect(shape(es)).toEqual(shape(en))
  })

  it('pluralises counts in both languages', () => {
    expect(en.views.pendingCount(1)).toBe('1 pending')
    expect(en.views.pendingCount(2)).toBe('2 pending')
    expect(es.views.pendingCount(1)).toBe('1 pendiente')
    expect(es.views.pendingCount(2)).toBe('2 pendientes')
  })

  it('translates validation keys and ignores missing errors', () => {
    expect(validationMessage(es, 'titleRequired')).toBe('Escribe un título')
    expect(validationMessage(en, 'titleRequired')).toBe('Enter a title')
    expect(validationMessage(en)).toBeNull()
  })
})
