import { describe, expect, it } from 'vitest'
import type { Stamp, Task } from '@/db/types'
import { attachmentAction, isNewer, mergeTask } from './merge'

const NO_STAMP: Partial<Record<'missing', Stamp>> = {}

function task(patch: Partial<Task>): Task {
  return {
    id: 't1',
    projectId: null,
    type: 'task',
    title: 'Local',
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
    ts: { title: { t: 10, d: 'a' }, status: { t: 10, d: 'a' } },
    updatedAt: 10,
    createdAt: 1,
    ...patch,
  }
}

describe('last writer wins per field', () => {
  it('compares stamps by time and then by device', () => {
    expect(isNewer({ t: 2, d: 'a' }, { t: 1, d: 'z' })).toBe(true)
    expect(isNewer({ t: 1, d: 'b' }, { t: 1, d: 'a' })).toBe(true)
    expect(isNewer({ t: 1, d: 'a' }, { t: 1, d: 'a' })).toBe(false)
    expect(isNewer(NO_STAMP.missing, { t: 1, d: 'a' })).toBe(false)
    expect(isNewer({ t: 0, d: '' }, NO_STAMP.missing)).toBe(true)
  })

  it('keeps the newest value of each field independently', () => {
    const local = task({ title: 'Local', status: 'doing', ts: { title: { t: 20, d: 'a' }, status: { t: 5, d: 'a' } } })
    const incoming = task({
      title: 'Remote',
      status: 'done',
      ts: { title: { t: 10, d: 'b' }, status: { t: 30, d: 'b' } },
      updatedAt: 30,
    })
    const merged = mergeTask(local, incoming)
    expect([merged.title, merged.status, merged.updatedAt]).toEqual(['Local', 'done', 30])
    expect(merged.ts.status).toEqual({ t: 30, d: 'b' })
    expect(mergeTask(incoming, local)).toEqual({ ...merged, ts: { title: merged.ts.title, status: merged.ts.status } })
  })

  it('never brings back a permanently deleted record', () => {
    const tombstone = task({ deleted: { t: 1, d: 'a' } })
    const edited = task({ title: 'Edited later', ts: { title: { t: 99, d: 'b' } } })
    expect(mergeTask(tombstone, edited).deleted).toBeDefined()
    expect(mergeTask(edited, tombstone).deleted).toBeDefined()
    expect(mergeTask(undefined, edited)).toBe(edited)
  })

  it('adds files only for live tasks and propagates removals', () => {
    const file = { id: 'f', taskId: 't1', name: 'a', type: '', size: 1, createdAt: 1 }
    expect(attachmentAction(undefined, file, true)).toBe('add')
    expect(attachmentAction(undefined, file, false)).toBe('keep')
    expect(attachmentAction({ ...file, deleted: 1 }, file, true)).toBe('keep')
    expect(attachmentAction(file, { ...file, deleted: 2 }, true)).toBe('remove')
    expect(attachmentAction(undefined, { ...file, deleted: 2 }, true)).toBe('keep')
  })
})

describe('change detection', () => {
  it('keeps the local record untouched when nothing in the backup is newer', () => {
    const local = task({ updatedAt: 50, ts: { title: { t: 20, d: 'a' }, status: { t: 20, d: 'a' } } })
    const older = task({ title: 'Old', updatedAt: 90, ts: { title: { t: 10, d: 'b' }, status: { t: 10, d: 'b' } } })
    expect(mergeTask(local, older)).toBe(local)
    expect(mergeTask(local, { ...local, tags: [...local.tags] })).toBe(local)
  })

  it('only moves updatedAt forward when a field from the backup wins', () => {
    const local = task({ updatedAt: 50, ts: { title: { t: 20, d: 'a' } } })
    const merged = mergeTask(local, task({ title: 'New', updatedAt: 60, ts: { title: { t: 30, d: 'b' } } }))
    expect([merged.title, merged.updatedAt]).toEqual(['New', 60])
  })
})
