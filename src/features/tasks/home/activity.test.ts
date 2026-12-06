import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { flowByDay, statusRows } from './activity'

const TODAY = '2026-11-28'

function task(overrides: Partial<Task>): Task {
  return {
    id: crypto.randomUUID(),
    ts: {},
    updatedAt: 0,
    createdAt: 0,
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
    ...overrides,
  }
}

function at(day: number, hour = 12): number {
  return new Date(2026, 10, day, hour).getTime()
}

describe('created vs completed per day', () => {
  it('adds up creations and completions day by day, oldest first', () => {
    const tasks = [
      task({ createdAt: at(28, 9) }),
      task({ createdAt: at(26), status: 'done', completedAt: at(28, 18) }),
      task({ createdAt: at(10), status: 'done', completedAt: at(27) }),
      task({ createdAt: at(1), status: 'done', completedAt: at(2) }),
    ]
    expect(flowByDay(tasks, TODAY, 3)).toEqual([
      { date: '2026-11-26', created: 1, completed: 0 },
      { date: '2026-11-27', created: 1, completed: 1 },
      { date: '2026-11-28', created: 2, completed: 2 },
    ])
  })

  it('ignores a completion date left on a reopened task', () => {
    const reopened = task({ createdAt: at(1), status: 'todo', completedAt: at(28) })
    expect(flowByDay([reopened], TODAY, 1)).toEqual([{ date: TODAY, created: 0, completed: 0 }])
  })

  it('crosses month boundaries', () => {
    const tasks = [task({ createdAt: new Date(2026, 11, 1, 10).getTime() })]
    expect(flowByDay(tasks, '2026-12-01', 2).map((day) => day.date)).toEqual(['2026-11-30', '2026-12-01'])
  })
})

describe('open work by status', () => {
  it('counts pending tasks in each open status, keeping empty ones', () => {
    const rows = statusRows([task({ status: 'todo' }), task({ status: 'review' }), task({ status: 'todo' })])
    expect(rows).toEqual([
      { status: 'todo', count: 2 },
      { status: 'doing', count: 0 },
      { status: 'review', count: 1 },
    ])
  })
})
