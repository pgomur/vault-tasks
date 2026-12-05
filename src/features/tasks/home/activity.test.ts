import { describe, expect, it } from 'vitest'
import type { Project, Task } from '@/db/types'
import { compareDone } from '@/features/tasks/store/task-index'
import { MAX_ROWS, NO_PROJECT_ID, completionsByDay, pendingByProject, projectLoads } from './activity'

const TODAY = '2026-11-28'
const AUTO = { noProject: 'No project', projectIds: [], limit: MAX_ROWS }

function done(completedAt: number, id: string): Task {
  return {
    id,
    ts: {},
    updatedAt: completedAt,
    createdAt: completedAt,
    projectId: null,
    type: 'task',
    title: id,
    notes: '',
    status: 'done',
    completedAt,
    dueDate: null,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
  }
}

function project(id: string, name: string, archivedAt: number | null = null): Project {
  return { id, name, color: '#3b82f6', order: 'a0', archivedAt, ts: {}, updatedAt: 0 }
}

describe('completions per day', () => {
  it('counts completed tasks for each of the last days, oldest first', () => {
    const tasks = [
      done(new Date(2026, 10, 28, 9).getTime(), 'a'),
      done(new Date(2026, 10, 28, 18).getTime(), 'b'),
      done(new Date(2026, 10, 26, 12).getTime(), 'c'),
      done(new Date(2026, 10, 10, 12).getTime(), 'old'),
    ].toSorted(compareDone)
    const days = completionsByDay(tasks, TODAY, 3)
    expect(days).toEqual([
      { date: '2026-11-26', day: '26', count: 1 },
      { date: '2026-11-27', day: '27', count: 0 },
      { date: '2026-11-28', day: '28', count: 2 },
    ])
  })

  it('crosses month boundaries', () => {
    const days = completionsByDay([], '2026-12-02', 4)
    expect(days.map((d) => d.date)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'])
  })
})

describe('pending tasks per project', () => {
  it('sorts by load, skips empty and archived projects, and adds tasks without project', () => {
    const projects = [project('p1', 'Home'), project('p2', 'Work'), project('p3', 'Empty'), project('p4', 'Old', 1)]
    const byProject = new Map([
      ['p1', 2],
      ['p2', 5],
      ['p4', 1],
    ])
    const loads = pendingByProject(byProject, 11, projects, AUTO)
    expect(loads.map((l) => [l.id, l.count])).toEqual([
      ['p2', 5],
      [NO_PROJECT_ID, 3],
      ['p1', 2],
    ])
  })

  it('keeps only the six largest rows, including tasks without project', () => {
    const projects = Array.from({ length: 9 }, (_, i) => project(`p${i}`, `Project ${i}`))
    const byProject = new Map(projects.map((p, i) => [p.id, 10 - i]))
    const pending = [...byProject.values()].reduce((a, b) => a + b, 0) + 7
    const loads = pendingByProject(byProject, pending, projects, AUTO)
    expect(loads).toHaveLength(MAX_ROWS)
    expect(loads.map((l) => l.id)).toEqual(['p0', 'p1', 'p2', NO_PROJECT_ID, 'p3', 'p4'])
  })

  it('shows every project when they fit', () => {
    const projects = Array.from({ length: 6 }, (_, i) => project(`p${i}`, `Project ${i}`))
    const byProject = new Map(projects.map((p) => [p.id, 1]))
    expect(pendingByProject(byProject, 6, projects, AUTO)).toHaveLength(6)
  })
})

describe('chosen projects and limits', () => {
  it('always shows the chosen projects and fills free rows with the busiest of the rest', () => {
    const projects = [project('p1', 'Home'), project('p2', 'Work'), project('p3', 'Empty')]
    const byProject = new Map([
      ['p1', 2],
      ['p2', 5],
    ])
    const loads = pendingByProject(byProject, 9, projects, { ...AUTO, projectIds: ['p3', 'p1'], limit: 2 })
    expect(loads.map((l) => [l.id, l.count])).toEqual([
      ['p2', 5],
      ['p1', 2],
    ])
    const limited = pendingByProject(byProject, 9, projects, { ...AUTO, projectIds: ['p3', 'p1'], limit: 1 })
    expect(limited.map((l) => l.id)).toEqual(['p1'])
  })

  it('adds a new busy project when there is room next to the chosen ones', () => {
    const projects = [project('p1', 'Home'), project('p2', 'New')]
    const byProject = new Map([
      ['p1', 4],
      ['p2', 1],
    ])
    const loads = pendingByProject(byProject, 5, projects, { ...AUTO, projectIds: ['p1'] })
    expect(loads.map((l) => l.id)).toEqual(['p1', 'p2'])
  })

  it('limits the automatic rows', () => {
    const projects = [project('p1', 'Home'), project('p2', 'Work')]
    const byProject = new Map([
      ['p1', 2],
      ['p2', 5],
    ])
    expect(pendingByProject(byProject, 7, projects, { ...AUTO, limit: 1 }).map((l) => l.id)).toEqual(['p2'])
  })

  it('falls back to the busiest projects when none of the chosen ones has pending tasks', () => {
    const projects = [project('p1', 'Home'), project('p2', 'Work'), project('p3', 'Empty')]
    const byProject = new Map([
      ['p1', 2],
      ['p2', 5],
    ])
    const loads = pendingByProject(byProject, 7, projects, { ...AUTO, projectIds: ['p3'] })
    expect(loads.map((l) => l.id)).toEqual(['p2', 'p1'])
  })
})

describe('project options', () => {
  it('lists every active project with its pending count and the tasks without project last', () => {
    const projects = [project('p1', 'Home'), project('p2', 'Empty'), project('p3', 'Old', 1)]
    const loads = projectLoads(new Map([['p1', 2]]), 5, projects, 'No project')
    expect(loads.map((l) => [l.id, l.count])).toEqual([
      ['p1', 2],
      ['p2', 0],
      [NO_PROJECT_ID, 3],
    ])
  })
})
