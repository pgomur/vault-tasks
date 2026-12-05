import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'
import { createTask, setTaskStatus, updateTask } from './tasks'
import { purgeTask } from './trash'
import { TASK_FIELDS, type Task } from './types'

let database: VaultDB

beforeEach(() => {
  database = new VaultDB(`test-${crypto.randomUUID()}`)
})

afterEach(async () => {
  await database.delete()
})

async function load(id: string): Promise<Task> {
  const task = await database.tasks.get(id)
  if (task === undefined) {
    throw new Error(`Task ${id} does not exist`)
  }
  return task
}

describe('tasks', () => {
  it('creates tasks with every field stamped and increasing order', async () => {
    const a = await createTask({ title: '  First  ' }, database)
    const b = await createTask({ title: 'Second', priority: 2 }, database)
    const first = await load(a)
    const second = await load(b)
    expect(first.title).toBe('First')
    expect(first.ts.title?.d).toMatch(/^[0-9a-f-]{36}$/u)
    expect(Object.keys(first.ts)).toHaveLength(TASK_FIELDS.length)
    expect(first.order < second.order).toBe(true)
  })

  it('only re-stamps the fields that change', async () => {
    const id = await createTask({ title: 'Original' }, database)
    const before = await load(id)
    await new Promise((resolve) => {
      setTimeout(resolve, 5)
    })
    await updateTask(id, { title: 'Changed' }, database)
    const after = await load(id)
    expect(after.title).toBe('Changed')
    expect(after.ts.title).not.toEqual(before.ts.title)
    expect(after.ts.notes).toEqual(before.ts.notes)
  })
})

describe('task status', () => {
  it('completing stores the completion time and reopening clears it', async () => {
    const id = await createTask({ title: 'Task' }, database)
    await setTaskStatus(id, 'done', database)
    expect((await load(id)).completedAt).toBeTypeOf('number')
    await setTaskStatus(id, 'todo', database)
    expect((await load(id)).completedAt).toBeNull()
  })

  it('an intermediate status does not count as completed', async () => {
    const id = await createTask({ title: 'Task', type: 'bug' }, database)
    await setTaskStatus(id, 'review', database)
    const task = await load(id)
    expect(task.status).toBe('review')
    expect(task.type).toBe('bug')
    expect(task.completedAt).toBeNull()
  })

  it('can create a task after deleting all of them', async () => {
    const first = await createTask({ title: 'First' }, database)
    await purgeTask(first, database)
    const second = await createTask({ title: 'Second' }, database)
    expect((await load(second)).order).not.toBe('')
  })

  it('deleting leaves an empty tombstone that can no longer be edited', async () => {
    const id = await createTask({ title: 'Secret', tags: ['private'] }, database)
    await purgeTask(id, database)
    await updateTask(id, { title: 'Resurrected' }, database)
    const tombstone = await load(id)
    expect(tombstone.deleted).toBeDefined()
    expect(tombstone.title).toBe('')
    expect(tombstone.tags).toEqual([])
    expect(tombstone.ts).toEqual({})
  })
})
