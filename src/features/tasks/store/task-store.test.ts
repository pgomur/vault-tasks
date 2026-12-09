import { describe, expect, it } from 'vitest'
import { db } from '@/db/db'
import { createTask, setTaskStatus, updateTask } from '@/db/tasks'
import { purgeTask, restoreTask, trashTask } from '@/db/trash'
import { indexTasks } from './task-index'
import { type TaskSnapshot, getTaskSnapshot, subscribeTasks } from './task-store'

function nextSnapshot(): Promise<TaskSnapshot> {
  const loaded = getTaskSnapshot()
  if (loaded !== undefined) {
    return Promise.resolve(loaded)
  }
  return new Promise((resolve) => {
    const unsubscribe = subscribeTasks(() => {
      const snapshot = getTaskSnapshot()
      if (snapshot !== undefined) {
        unsubscribe()
        resolve(snapshot)
      }
    })
  })
}

function current(): TaskSnapshot {
  const snapshot = getTaskSnapshot()
  if (snapshot === undefined) {
    throw new Error('The store has not loaded yet')
  }
  return snapshot
}

function find(snapshot: TaskSnapshot, id: string): unknown {
  return snapshot.index.pending.find((task) => task.id === id)
}

describe('in-memory task store', () => {
  it('applies changes incrementally and keeps unchanged tasks', async () => {
    const loaded = nextSnapshot()
    await loaded
    const a = await createTask({ title: 'A' })
    const b = await createTask({ title: 'B' })
    const afterCreate = current()
    expect(afterCreate.index.pending.map((task) => task.title).toSorted()).toEqual(['A', 'B'])
    expect(afterCreate.sortedHex).toHaveLength(2)

    await updateTask(a, { title: 'A2' })
    const afterUpdate = current()
    expect(afterUpdate).not.toBe(afterCreate)
    expect(afterUpdate.idsVersion).toBe(afterCreate.idsVersion)
    expect(afterUpdate.sortedHex).toBe(afterCreate.sortedHex)
    expect(find(afterUpdate, b)).toBe(find(afterCreate, b))
    expect(find(afterUpdate, a)).not.toBe(find(afterCreate, a))
  })

  it('drops permanently deleted tasks from memory but keeps their id for stable keys', async () => {
    await nextSnapshot()
    const gone = await createTask({ title: 'Gone' })
    await trashTask(gone)
    await purgeTask(gone)
    const snapshot = current()
    expect(snapshot.byId.has(gone)).toBe(false)
    expect(snapshot.sortedHex.length).toBeGreaterThan(snapshot.byId.size)
  })
})

const STATUSES = ['todo', 'doing', 'review', 'done'] as const
const DUES = [null, '2026-11-20', '2026-11-28', '2026-12-05'] as const

function pick<T>(items: readonly T[], seed: number): T {
  const item = items[seed % items.length]
  if (item === undefined) {
    throw new Error('empty list')
  }
  return item
}

async function randomOperation(ids: string[], seed: number): Promise<void> {
  const target = pick(ids, seed)
  const operation = seed % 6
  if (operation === 0) {
    ids.push(await createTask({ title: `T${seed}`, dueDate: pick(DUES, seed >> 3) }))
  } else if (operation === 1) {
    await setTaskStatus(target, pick(STATUSES, seed >> 2))
  } else if (operation === 2) {
    await updateTask(target, { dueDate: pick(DUES, seed >> 4) })
  } else if (operation === 3) {
    await trashTask(target)
  } else if (operation === 4) {
    await restoreTask(target)
  } else {
    await purgeTask(target)
  }
}

async function runOperations(ids: string[], seed: number, remaining: number): Promise<void> {
  if (remaining === 0) {
    return
  }
  const next = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
  await randomOperation(ids, next)
  await runOperations(ids, next, remaining - 1)
}

describe('incremental index consistency', () => {
  it('matches an index rebuilt from the database after hundreds of operations', async () => {
    await nextSnapshot()
    const ids = [await createTask({ title: 'Seed' })]
    await runOperations(ids, 11, 150)
    const rebuilt = indexTasks(await db.tasks.toArray())
    expect(current().index.pending.map((task) => task.id)).toEqual(rebuilt.pending.map((task) => task.id))
    expect(current().index.done.map((task) => task.id)).toEqual(rebuilt.done.map((task) => task.id))
    expect(current().index.trashed.map((task) => task.id)).toEqual(rebuilt.trashed.map((task) => task.id))
  })
})
