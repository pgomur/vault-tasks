import { describe, expect, it } from 'vitest'
import { DEFAULT_HOME_SETTINGS, parseHomeSettings } from './home-settings'

describe('home settings', () => {
  it('defaults to everything visible, 14 days and up to 6 automatic projects', () => {
    expect(DEFAULT_HOME_SETTINGS).toEqual({
      version: 1,
      charts: { completed: true, projects: true },
      completedDays: 14,
      projectIds: [],
      projectLimit: 6,
      sections: { overdue: false, today: true, undated: true, upcoming: false },
      columns: { key: true, status: true, priority: true, project: true, due: true },
      filters: { status: true, priority: true, type: true, project: true },
    })
  })

  it('keeps valid values and repairs invalid ones field by field', () => {
    const settings = parseHomeSettings({
      charts: { completed: false, projects: 'yes' },
      completedDays: 30,
      projectIds: ['p1', 'p2'],
      projectLimit: 9,
      columns: null,
    })
    expect(settings.charts).toEqual({ completed: false, projects: true })
    expect(settings.completedDays).toBe(30)
    expect(settings.projectIds).toEqual(['p1', 'p2'])
    expect(settings.projectLimit).toBe(6)
    expect(settings.columns).toEqual(DEFAULT_HOME_SETTINGS.columns)
  })

  it('falls back to defaults for anything that is not an object', () => {
    expect(parseHomeSettings('nope')).toEqual(DEFAULT_HOME_SETTINGS)
    expect(parseHomeSettings(null)).toEqual(DEFAULT_HOME_SETTINGS)
  })
})
