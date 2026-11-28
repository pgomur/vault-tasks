import { describe, expect, it } from 'vitest'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { daysBetween, formatDue, formatDueLong, formatFullDate, formatLongDay, formatRelative } from './dates'

const TODAY = '2026-11-28'
const NOW = 1_000_000_000

describe('dates', () => {
  it('counts days between dates regardless of time zone', () => {
    expect(daysBetween('2026-11-28', '2026-12-01')).toBe(3)
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
  })

  it('uses relative labels near today', () => {
    expect(formatDue('2026-11-28', TODAY, en.dates)).toBe('Today')
    expect(formatDue('2026-11-27', TODAY, en.dates)).toBe('Yesterday')
    expect(formatDue('2026-11-29', TODAY, en.dates)).toBe('Tomorrow')
    expect(formatDue('2026-12-01', TODAY, en.dates)).toBe('Tuesday')
    expect(formatDue('2026-12-10', TODAY, en.dates)).toBe('Dec 10')
  })

  it('marks past dates as overdue', () => {
    expect(formatDueLong('2026-11-27', TODAY, en.dates)).toBe('Yesterday, Nov 27 · overdue')
    expect(formatDueLong('2026-11-28', TODAY, en.dates)).toBe('Today, Nov 28')
  })

  it('formats the full day name', () => {
    expect(formatLongDay(TODAY, en.dates.locale)).toBe('Saturday, November 28')
  })

  it('formats relative times', () => {
    expect(formatRelative(NOW - 10_000, NOW, en.dates)).toBe('just now')
    expect(formatRelative(NOW - 120_000, NOW, en.dates)).toBe('2 minutes ago')
  })
})

describe('dates in Spanish', () => {
  it('uses Spanish relative labels and formats', () => {
    expect(formatDue('2026-11-27', TODAY, es.dates)).toBe('Ayer')
    expect(formatDue('2026-11-29', TODAY, es.dates)).toBe('Mañana')
    expect(formatDue('2026-12-01', TODAY, es.dates)).toBe('Martes')
    expect(formatDue('2026-12-10', TODAY, es.dates)).toBe('10 dic')
    expect(formatDueLong('2026-11-27', TODAY, es.dates)).toBe('Ayer, 27 nov · vencida')
    expect(formatLongDay(TODAY, es.dates.locale)).toBe('Sábado, 28 de noviembre')
    expect(formatRelative(NOW - 120_000, NOW, es.dates)).toBe('hace 2 minutos')
    expect(formatFullDate(Date.UTC(2026, 10, 20, 12), es.dates.locale)).toBe('20 nov 2026')
  })
})
