import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { NO_PROJECT } from '@/features/tasks/shared/no-project'
import { EMPTY_FILTER, isFilterActive, taskMatcher, toggleValue } from './task-filter'

function task(overrides: Partial<Task>): Task {
  return {
    id: crypto.randomUUID(),
    projectId: null,
    type: 'task',
    title: 'Task',
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
    ts: {},
    updatedAt: 0,
    createdAt: 0,
    ...overrides,
  }
}

describe('task filter', () => {
  it('matches everything when empty', () => {
    expect(isFilterActive(EMPTY_FILTER)).toBe(false)
    expect(taskMatcher(EMPTY_FILTER)(task({}))).toBe(true)
  })

  it('combines facets with AND and values with OR', () => {
    const matches = taskMatcher({ ...EMPTY_FILTER, statuses: ['todo', 'doing'], priorities: [1] })
    expect(matches(task({ status: 'doing', priority: 1 }))).toBe(true)
    expect(matches(task({ status: 'doing', priority: 2 }))).toBe(false)
    expect(matches(task({ status: 'review', priority: 1 }))).toBe(false)
  })

  it('filters by type and project, including tasks without project', () => {
    const matches = taskMatcher({ ...EMPTY_FILTER, types: ['bug'], projects: ['p1', NO_PROJECT] })
    expect(matches(task({ type: 'bug', projectId: 'p1' }))).toBe(true)
    expect(matches(task({ type: 'bug' }))).toBe(true)
    expect(matches(task({ type: 'bug', projectId: 'p2' }))).toBe(false)
    expect(matches(task({ type: 'task', projectId: 'p1' }))).toBe(false)
  })

  it('searches title and notes ignoring case and accents', () => {
    const matches = taskMatcher({ ...EMPTY_FILTER, text: '  calculo ' })
    expect(isFilterActive({ ...EMPTY_FILTER, text: '  calculo ' })).toBe(true)
    expect(matches(task({ title: 'Revisar el Cálculo' }))).toBe(true)
    expect(matches(task({ notes: 'cálculo del IVA' }))).toBe(true)
    expect(matches(task({ title: 'Otra cosa' }))).toBe(false)
  })

  it('filters by an inclusive due date range or a single day', () => {
    const range = taskMatcher({ ...EMPTY_FILTER, dateFrom: '2026-12-03', dateTo: '2026-12-10' })
    expect(isFilterActive({ ...EMPTY_FILTER, dateFrom: '2026-12-03', dateTo: null })).toBe(true)
    expect(range(task({ dueDate: '2026-12-03' }))).toBe(true)
    expect(range(task({ dueDate: '2026-12-10' }))).toBe(true)
    expect(range(task({ dueDate: '2026-12-11' }))).toBe(false)
    expect(range(task({ dueDate: null }))).toBe(false)
    const day = taskMatcher({ ...EMPTY_FILTER, dateFrom: '2026-12-03', dateTo: null })
    expect(day(task({ dueDate: '2026-12-03' }))).toBe(true)
    expect(day(task({ dueDate: '2026-12-04' }))).toBe(false)
  })

  it('toggles values', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b'])
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b'])
  })
})

describe('deleted tasks in the status filter', () => {
  it('matches deleted tasks only through the deleted option', () => {
    const open = task({ status: 'todo' })
    const deleted = task({ status: 'todo', trashedAt: 5 })
    const byStatus = taskMatcher({ ...EMPTY_FILTER, statuses: ['todo'] })
    const byDeleted = taskMatcher({ ...EMPTY_FILTER, statuses: ['trashed'] })
    expect([byStatus(open), byStatus(deleted)]).toEqual([true, false])
    expect([byDeleted(open), byDeleted(deleted)]).toEqual([false, true])
  })
})
