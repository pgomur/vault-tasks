import { describe, expect, it } from 'vitest'
import type { Project, Task } from '@/db/types'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { contribute, emptyAggregates, sidebarCounts } from '@/features/tasks/store/task-aggregates'
import { indexTasks } from '@/features/tasks/store/task-index'
import { buildView } from './views'

const TODAY = '2026-11-28'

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
    ts: {},
    updatedAt: 0,
    createdAt: 0,
    ...overrides,
  }
}

const project: Project = { id: 'p1', name: 'Home', color: '#000', order: 'a0', archivedAt: null, ts: {}, updatedAt: 0 }

describe('views', () => {
  it('Today splits overdue, due today and completed today', () => {
    const tasks = [
      task({ title: 'Late', dueDate: '2026-11-27' }),
      task({ title: 'Due today', dueDate: TODAY }),
      task({ title: 'Tomorrow', dueDate: '2026-11-29' }),
      task({ title: 'Finished', status: 'done', completedAt: new Date(2026, 10, 28, 10).getTime() }),
      task({ title: 'Deleted', dueDate: TODAY, deleted: { t: 1, d: 'x' } }),
    ]
    const view = buildView({ kind: 'today' }, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['Overdue', ['Late']],
      ['Today', ['Due today']],
      ['Completed', ['Finished']],
    ])
    expect(view.subtitle).toBe('Saturday, November 28 · 2 pending')
    expect(view.quickAdd?.defaults).toEqual({ dueDate: TODAY })
  })
})

describe('filtered views', () => {
  it('in progress and in review tasks remain pending', () => {
    const tasks = [task({ dueDate: TODAY, status: 'doing' }), task({ dueDate: TODAY, status: 'review' })]
    const view = buildView({ kind: 'today' }, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => g.label)).toEqual(['Today'])
    expect(view.tasks).toHaveLength(2)
  })

  it('Upcoming groups by day', () => {
    const tasks = [task({ dueDate: '2026-11-29' }), task({ dueDate: '2026-11-29' }), task({ dueDate: '2026-12-10' })]
    const view = buildView({ kind: 'upcoming' }, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => [g.label, g.tasks.length])).toEqual([
      ['Tomorrow, Nov 29', 2],
      ['Dec 10', 1],
    ])
  })

  it('search ignores case and accents', () => {
    const tasks = [task({ title: 'Call the plumber' }), task({ title: 'Other', notes: 'Order café supplies' })]
    expect(
      buildView({ kind: 'search', query: 'PLUMBER' }, indexTasks(tasks), [], TODAY, en).groups[0]?.tasks,
    ).toHaveLength(1)
    expect(
      buildView({ kind: 'search', query: 'cafe' }, indexTasks(tasks), [], TODAY, en).groups[0]?.tasks,
    ).toHaveLength(1)
  })

  it('search finds tasks by key', () => {
    const tasks = [task({ id: '3f9a2c4d-0000-4000-8000-000000000001', title: 'One' }), task({ title: 'Other' })]
    const view = buildView({ kind: 'search', query: 'VT-3F9A2C' }, indexTasks(tasks), [], TODAY, en)
    expect(view.tasks.map((t) => t.title)).toEqual(['One'])
  })

  it('project view uses its name and preselects it for new tasks', () => {
    const view = buildView(
      { kind: 'project', projectId: 'p1' },
      indexTasks([task({ projectId: 'p1' })]),
      [project],
      TODAY,
      en,
    )
    expect(view.title).toBe('Home')
    expect(view.quickAdd?.defaults).toEqual({ projectId: 'p1' })
  })
})

describe('sidebar counters', () => {
  it('counts pending tasks per view, project and tag', () => {
    const aggregates = emptyAggregates()
    const tasks = [
      task({ dueDate: TODAY, projectId: 'p1', tags: ['errands'] }),
      task({ dueDate: '2026-12-01', tags: ['errands'] }),
      task({ status: 'done', projectId: 'p1' }),
    ]
    for (const item of tasks) {
      contribute(aggregates, item, 1)
    }
    const counts = sidebarCounts(aggregates, TODAY)
    expect(counts.today).toBe(1)
    expect(counts.upcoming).toBe(1)
    expect(counts.all).toBe(2)
    expect(counts.byProject.get('p1')).toBe(1)
    expect(counts.tags).toEqual([{ tag: 'errands', count: 2 }])
  })
})

describe('views in Spanish', () => {
  it('builds the Today view with Spanish labels', () => {
    const tasks = [task({ dueDate: '2026-11-27' }), task({ dueDate: TODAY })]
    const view = buildView({ kind: 'today' }, indexTasks(tasks), [], TODAY, es)
    expect(view.title).toBe('Hoy')
    expect(view.subtitle).toBe('Sábado, 28 de noviembre · 2 pendientes')
    expect(view.groups.map((g) => g.label)).toEqual(['Vencidas', 'Hoy'])
  })
})
