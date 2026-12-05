import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { type TaskAggregates, contribute, emptyAggregates, sidebarCounts } from './task-aggregates'
import { compareTasks, insertOrdered, removeOrdered } from './task-order'

const DATES = [null, '2026-11-20', '2026-11-28', '2026-12-05']
const STATUSES = ['todo', 'doing', 'review', 'done'] as const

function random<T>(items: readonly T[], seed: number): T {
  const item = items[seed % items.length]
  if (item === undefined) {
    throw new Error('empty list')
  }
  return item
}

function makeTask(id: number, seed: number): Task {
  return {
    id: `id-${String(id).padStart(4, '0')}`,
    projectId: seed % 3 === 0 ? null : `p${seed % 3}`,
    type: 'task',
    title: `Task ${id}`,
    notes: '',
    status: random(STATUSES, seed),
    completedAt: null,
    dueDate: random(DATES, seed >> 2),
    priority: 0,
    tags: seed % 5 === 0 ? ['errands'] : [],
    order: `a${seed % 7}`,
    parentId: null,
    trashedAt: seed % 7 === 0 ? seed : null,
    ts: {},
    updatedAt: 0,
    createdAt: 0,
    ...(seed % 11 === 0 ? { deleted: { t: 1, d: 'x' } } : {}),
  }
}

function rebuild(tasks: Iterable<Task>): TaskAggregates {
  const aggregates = emptyAggregates()
  for (const task of tasks) {
    contribute(aggregates, task, 1)
  }
  return aggregates
}

function simulate(steps: number): { ordered: Task[]; aggregates: TaskAggregates; byId: Map<number, Task> } {
  const ordered: Task[] = []
  const aggregates = emptyAggregates()
  const byId = new Map<number, Task>()
  let seed = 7
  for (let step = 0; step < steps; step += 1) {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
    const id = seed % 300
    const previous = byId.get(id)
    if (previous !== undefined) {
      removeOrdered(ordered, previous)
      contribute(aggregates, previous, -1)
    }
    const next = makeTask(id, seed)
    byId.set(id, next)
    insertOrdered(ordered, next)
    contribute(aggregates, next, 1)
  }
  return { ordered, aggregates, byId }
}

describe('incremental maintenance', () => {
  it('incremental order matches a full sort after thousands of changes', () => {
    const { ordered, byId } = simulate(5000)
    expect(ordered).toEqual([...byId.values()].toSorted(compareTasks))
  })

  it('incremental counters match a full recount', () => {
    const { aggregates, byId } = simulate(5000)
    expect(sidebarCounts(aggregates)).toEqual(sidebarCounts(rebuild(byId.values())))
  })
})
