import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { findTaskByKey } from './find-task'

function task(id: string, deleted = false): Task {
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
    order: 'a0',
    parentId: null,
    trashedAt: null,
    ...(deleted ? { deleted: { t: 1, d: 'device' } } : {}),
  }
}

describe('task from its key', () => {
  const tasks = [
    task('1c6a19aa-0000-4000-8000-000000000000'),
    task('1c6a19bb-0000-4000-8000-000000000000'),
    task('2b0000aa-0000-4000-8000-000000000000'),
    task('3d0000aa-0000-4000-8000-000000000000', true),
  ]

  it('finds the only task whose id starts with the key, in any case', () => {
    expect(findTaskByKey(tasks, 'VT-2B0000')?.id).toBe('2b0000aa-0000-4000-8000-000000000000')
    expect(findTaskByKey(tasks, 'vt-1c6a19a')?.id).toBe('1c6a19aa-0000-4000-8000-000000000000')
  })

  it('returns nothing for ambiguous, deleted, unknown or malformed keys', () => {
    expect(findTaskByKey(tasks, 'VT-1C6A19')).toBeUndefined()
    expect(findTaskByKey(tasks, 'VT-3D0000')).toBeUndefined()
    expect(findTaskByKey(tasks, 'VT-FFFFFF')).toBeUndefined()
    expect(findTaskByKey(tasks, 'hello')).toBeUndefined()
  })
})
