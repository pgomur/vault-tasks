import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { ChildIndex } from './task-children'

function task(id: string, parentId: string | null, order: string, deleted = false): Task {
  return {
    id,
    ts: {},
    updatedAt: 0,
    createdAt: 0,
    projectId: null,
    type: 'task',
    title: id,
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order,
    parentId,
    trashedAt: null,
    ...(deleted ? { deleted: { t: 1, d: 'device' } } : {}),
  }
}

describe('child index', () => {
  it('lists the live children of a parent in order and follows changes', () => {
    const index = new ChildIndex()
    const a = task('a', 'p', 'a2')
    const b = task('b', 'p', 'a1')
    const byId = new Map([a, b, task('p', null, 'a0')].map((item) => [item.id, item]))
    index.reset(byId.values())
    expect(index.childrenOf('p', byId).map((child) => child.id)).toEqual(['b', 'a'])

    const removed = task('b', 'p', 'a1', true)
    index.replace(b, removed)
    byId.set('b', removed)
    expect(index.childrenOf('p', byId).map((child) => child.id)).toEqual(['a'])
    expect(index.childrenOf('nobody', byId)).toEqual([])
  })

  it('hides deleted children of a live parent but shows them for a deleted parent', () => {
    const index = new ChildIndex()
    const kept = task('a', 'p', 'a1')
    const trashed = { ...task('b', 'p', 'a2'), trashedAt: 5 }
    const parent = task('p', null, 'a0')
    const byId = new Map([kept, trashed, parent].map((item) => [item.id, item]))
    index.reset(byId.values())
    expect(index.childrenOf('p', byId).map((child) => child.id)).toEqual(['a'])
    byId.set('p', { ...parent, trashedAt: 5 })
    expect(index.childrenOf('p', byId).map((child) => child.id)).toEqual(['a', 'b'])
  })
})
