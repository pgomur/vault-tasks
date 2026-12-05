import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'
import { createProject } from './projects'
import { createTask, statusPatch, updateTasksWith } from './tasks'
import { restoreTasks, trashTasks } from './trash'
import type { Task } from './types'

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

describe('bulk task changes', () => {
  it('applies one patch to several tasks', async () => {
    const first = await createTask({ title: 'One' }, database)
    const second = await createTask({ title: 'Two' }, database)
    await updateTasksWith([first, second], () => statusPatch('done'), database)
    expect((await load(first)).status).toBe('done')
    expect((await load(second)).completedAt).not.toBeNull()
  })

  it('skips tasks whose patch is null', async () => {
    const first = await createTask({ title: 'One' }, database)
    const before = await load(first)
    await updateTasksWith([first], () => null, database)
    expect(await load(first)).toStrictEqual(before)
  })

  it('moves subtasks along when the project changes', async () => {
    const projectId = await createProject({ name: 'Home', color: 'blue' }, database)
    const parent = await createTask({ title: 'Trip' }, database)
    const child = await createTask({ title: 'Pack', parentId: parent }, database)
    await updateTasksWith([parent], () => ({ projectId }), database)
    expect((await load(child)).projectId).toBe(projectId)
  })

  it('trashes and restores several tasks, ignoring duplicates', async () => {
    const first = await createTask({ title: 'One' }, database)
    const second = await createTask({ title: 'Two' }, database)
    await trashTasks([first, second, first], database)
    expect((await load(first)).trashedAt).not.toBeNull()
    expect((await load(second)).trashedAt).not.toBeNull()
    await restoreTasks([first, second], database)
    expect((await load(first)).trashedAt).toBeNull()
    expect((await load(second)).trashedAt).toBeNull()
  })
})
