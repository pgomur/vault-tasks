import { describe, expect, it } from 'vitest'
import { CALENDAR_MODES, parseCalendarMode } from './calendar-mode'

describe('parseCalendarMode', () => {
  it('offers only the month and week views', () => {
    expect(CALENDAR_MODES).toEqual(['month', 'week'])
  })

  it('keeps a stored month or week view', () => {
    expect(parseCalendarMode('week')).toBe('week')
    expect(parseCalendarMode('month')).toBe('month')
  })

  it('opens the month when the stored view no longer exists or is missing', () => {
    expect(parseCalendarMode('agenda')).toBe('month')
    expect(parseCalendarMode(null)).toBe('month')
  })
})
