import { describe, expect, it } from 'vitest'
import { DEFAULT_HOME_SETTINGS, parseHomeSettings } from './home-settings'

describe('home settings', () => {
  it('defaults to both charts visible over 14 days', () => {
    expect(DEFAULT_HOME_SETTINGS).toEqual({
      version: 1,
      charts: { flow: true, status: true },
      completedDays: 14,
      sections: { overdue: false, today: true, undated: true, upcoming: false },
      columns: { key: true, status: true, priority: true, project: true, due: true },
      filters: { status: true, priority: true, type: true, project: true },
    })
  })

  it('keeps valid values and repairs invalid ones field by field', () => {
    const settings = parseHomeSettings({
      charts: { flow: false, status: 'yes' },
      completedDays: 30,
      columns: null,
    })
    expect(settings.charts).toEqual({ flow: false, status: true })
    expect(settings.completedDays).toBe(30)
    expect(settings.columns).toEqual(DEFAULT_HOME_SETTINGS.columns)
  })

  it('falls back to defaults for anything that is not an object', () => {
    expect(parseHomeSettings('nope')).toEqual(DEFAULT_HOME_SETTINGS)
    expect(parseHomeSettings(null)).toEqual(DEFAULT_HOME_SETTINGS)
  })
})
