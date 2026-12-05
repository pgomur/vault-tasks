import { describe, expect, it } from 'vitest'
import {
  addMonths,
  monthGrid,
  monthNames,
  monthStart,
  monthTitle,
  startOfWeek,
  weekDays,
  weekTitle,
  weekdayNames,
} from './calendar-dates'

describe('calendar dates', () => {
  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-12-04')).toBe('2026-11-30')
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30')
    expect(startOfWeek('2026-12-06')).toBe('2026-11-30')
    expect(weekDays('2026-12-31')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
  })

  it('builds whole weeks that cover the month', () => {
    const december = monthGrid('2026-12-15')
    expect(december[0]).toBe('2026-11-30')
    expect(december.at(-1)).toBe('2027-01-03')
    expect(december).toHaveLength(35)
    const february = monthGrid('2027-02-10')
    expect(february[0]).toBe('2027-02-01')
    expect(february).toHaveLength(28)
  })

  it('moves between months without skipping short ones', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-01')
    expect(addMonths('2027-01-15', -1)).toBe('2026-12-01')
  })

  it('formats titles and weekday names for the locale', () => {
    expect(monthTitle('2026-12-04', 'es-ES')).toBe('Diciembre de 2026')
    expect(monthTitle('2026-12-04', 'en-US')).toBe('December 2026')
    expect(weekTitle('2026-12-04', 'en-US').replaceAll(/\s/gu, ' ')).toBe('Nov 30 – Dec 6, 2026')
    expect(weekdayNames('en-US', 'short')).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
  })

  it('lists month names and builds the first day of any month', () => {
    expect(monthNames('es-ES', 'long').slice(0, 2)).toEqual(['Enero', 'Febrero'])
    expect(monthNames('en-US', 'short')).toHaveLength(12)
    expect(monthNames('es-ES', 'short').every((name) => !name.endsWith('.'))).toBe(true)
    expect(monthStart(2031, 0)).toBe('2031-01-01')
    expect(monthStart(2026, 11)).toBe('2026-12-01')
  })
})
