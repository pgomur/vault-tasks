import { describe, expect, it } from 'vitest'
import { finishReturn, initialFilter, markLeftForTask, rememberFilter } from './return-filter'
import { EMPTY_FILTER } from './task-filter'

describe('filters when coming back from a task page', () => {
  const filter = { ...EMPTY_FILTER, text: 'invoice' }

  it('restores the last filter of the same view only after visiting a task', () => {
    rememberFilter('all', filter)
    expect(initialFilter('all')).toBe(EMPTY_FILTER)
    markLeftForTask()
    expect(initialFilter('all')).toBe(filter)
    expect(initialFilter('upcoming')).toBe(EMPTY_FILTER)
    finishReturn()
    expect(initialFilter('all')).toBe(EMPTY_FILTER)
  })
})
