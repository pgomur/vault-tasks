import { describe, expect, it } from 'vitest'
import type { Project, Task } from '@/db/types'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { contribute, emptyAggregates, sidebarCounts } from '@/features/tasks/store/task-aggregates'
import { indexTasks } from '@/features/tasks/store/task-index'
import { type View, buildView } from './views'

const TODAY = '2026-11-28'
const HOME_SECTIONS = { overdue: false, today: true, undated: true, upcoming: false }
const HOME: View = { kind: 'home', sections: HOME_SECTIONS }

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

const project: Project = { id: 'p1', name: 'Home', color: '#000', order: 'a0', archivedAt: null, ts: {}, updatedAt: 0 }

describe('views', () => {
  it('Home shows undated and due today tasks, without overdue or completed ones', () => {
    const tasks = [
      task({ title: 'Late', dueDate: '2026-11-27' }),
      task({ title: 'Someday' }),
      task({ title: 'Due today', dueDate: TODAY }),
      task({ title: 'Tomorrow', dueDate: '2026-11-29' }),
      task({ title: 'Finished', status: 'done', completedAt: new Date(2026, 10, 28, 10).getTime() }),
      task({ title: 'Deleted', dueDate: TODAY, deleted: { t: 1, d: 'x' } }),
    ]
    const view = buildView(HOME, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['Today', ['Due today']],
      ['No date', ['Someday']],
    ])
    expect(view.subtitle).toBe('Saturday, November 28')
    expect(view.newTask).toEqual({ dueDate: TODAY })
  })
})

describe('home sections', () => {
  it('hides the sections turned off in the settings', () => {
    const tasks = [task({ title: 'Someday' }), task({ title: 'Due today', dueDate: TODAY })]
    const view = buildView(
      { kind: 'home', sections: { ...HOME_SECTIONS, undated: false } },
      indexTasks(tasks),
      [],
      TODAY,
      en,
    )
    expect(view.groups.map((g) => g.label)).toEqual(['Today'])
    expect(view.subtitle).toBe('Saturday, November 28')
  })
})

describe('optional home sections', () => {
  it('adds overdue and the next 7 days in order when turned on', () => {
    const tasks = [
      task({ title: 'Late', dueDate: '2026-11-20' }),
      task({ title: 'Due today', dueDate: TODAY }),
      task({ title: 'Someday' }),
      task({ title: 'Tomorrow', dueDate: '2026-11-29' }),
      task({ title: 'In a week', dueDate: '2026-12-05' }),
      task({ title: 'Too far', dueDate: '2026-12-06' }),
    ]
    const sections = { overdue: true, today: true, undated: true, upcoming: true }
    const view = buildView({ kind: 'home', sections }, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['Overdue', ['Late']],
      ['Today', ['Due today']],
      ['No date', ['Someday']],
      ['Next 7 days', ['Tomorrow', 'In a week']],
    ])
    expect(view.subtitle).toBe('Saturday, November 28')
  })
})

describe('filtered views', () => {
  it('in progress and in review tasks remain pending', () => {
    const tasks = [task({ dueDate: TODAY, status: 'doing' }), task({ dueDate: TODAY, status: 'review' })]
    const view = buildView(HOME, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => g.label)).toEqual(['Today'])
    expect(view.tasks).toHaveLength(2)
  })

  it('the calendar view only carries its title', () => {
    const tasks = [task({ dueDate: '2026-11-29' }), task({ dueDate: '2026-12-10' })]
    const view = buildView({ kind: 'upcoming' }, indexTasks(tasks), [], TODAY, en)
    expect(view.title).toBe('Calendar')
    expect(view.subtitle).toBe('')
    expect(view.groups).toEqual([])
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
    expect(view.newTask).toEqual({ projectId: 'p1' })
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
    const counts = sidebarCounts(aggregates)
    expect(counts).not.toHaveProperty('upcoming')
    expect(counts.byProject.get('p1')).toBe(1)
    expect(counts.tags).toEqual([{ tag: 'errands', count: 2 }])
  })
})

describe('views in Spanish', () => {
  it('builds the Home view with Spanish labels', () => {
    const tasks = [task({ dueDate: '2026-11-27' }), task({}), task({ dueDate: TODAY })]
    const view = buildView(HOME, indexTasks(tasks), [], TODAY, es)
    expect(view.title).toBe('Inicio')
    expect(view.subtitle).toBe('Sábado, 28 de noviembre')
    expect(view.groups.map((g) => g.label)).toEqual(['Hoy', 'Sin fecha'])
  })
})

describe('All view', () => {
  it('All groups tasks by status in workflow order and skips empty statuses', () => {
    const tasks = [
      task({ title: 'Open' }),
      task({ title: 'Checking', status: 'review' }),
      task({ title: 'Another open' }),
      task({ title: 'Finished', status: 'done', completedAt: new Date(2026, 10, 28, 10).getTime() }),
    ]
    const view = buildView({ kind: 'all' }, indexTasks(tasks), [], TODAY, en)
    expect(view.groups.map((g) => [g.id, g.label, g.tasks.length])).toEqual([
      ['todo', 'To do', 2],
      ['review', 'In review', 1],
      ['done', 'Done', 1],
    ])
    expect(view.subtitle).toBe('3 pending')
  })

  it('projects and searches use the same status groups', () => {
    const tasks = [
      task({ title: 'Paint', projectId: 'p1', status: 'doing' }),
      task({ title: 'Plan', projectId: 'p1' }),
      task({ title: 'Elsewhere', status: 'doing' }),
    ]
    const index = indexTasks(tasks)
    const inProject = buildView({ kind: 'project', projectId: 'p1' }, index, [], TODAY, en)
    expect(inProject.groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['To do', ['Plan']],
      ['In progress', ['Paint']],
    ])
    const search = buildView({ kind: 'search', query: 'p' }, index, [], TODAY, en)
    expect(search.groups.map((g) => g.label)).toEqual(['To do', 'In progress'])
  })

  it('All shows deleted tasks last, newest first, and other views leave them out', () => {
    const tasks = [
      task({ title: 'Open' }),
      task({ title: 'Deleted first', trashedAt: 10 }),
      task({ title: 'Deleted later', trashedAt: 20, status: 'done' }),
    ]
    const index = indexTasks(tasks)
    const all = buildView({ kind: 'all' }, index, [], TODAY, en)
    expect(all.groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['To do', ['Open']],
      ['Deleted', ['Deleted later', 'Deleted first']],
    ])
    expect(all.subtitle).toBe('1 pending')
    const search = buildView({ kind: 'search', query: 'deleted' }, index, [], TODAY, en)
    expect(search.groups).toEqual([])
  })
})
