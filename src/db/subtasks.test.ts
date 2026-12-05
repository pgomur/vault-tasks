import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addAttachments } from './attachments'
import { VaultDB } from './db'
import { addSubtask, subtaskProgress } from './subtasks'
import { createTask, setTaskStatus, updateTask } from './tasks'
import { purgeTask } from './trash'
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

function childrenOf(id: string): Promise<Task[]> {
  return database.tasks.where('parentId').equals(id).sortBy('order')
}

async function newChild(parentId: string, title: string): Promise<string> {
  const id = await addSubtask(parentId, title, database)
  if (id === null) {
    throw new Error('The subtask was not created')
  }
  return id
}

describe('subtasks as tasks', () => {
  it('creates real tasks under the parent, in the parent project, ignoring blank titles', async () => {
    const project = 'p1'
    const parent = await createTask({ title: 'Trip', projectId: project }, database)
    await newChild(parent, '  Book flights ')
    expect(await addSubtask(parent, '   ', database)).toBeNull()
    await newChild(parent, 'Pack')
    const children = await childrenOf(parent)
    expect(children.map((child) => [child.title, child.projectId, child.status])).toEqual([
      ['Book flights', project, 'todo'],
      ['Pack', project, 'todo'],
    ])
    expect((await load(parent)).parentId).toBeNull()
  })

  it('only allows one level of nesting', async () => {
    const parent = await createTask({ title: 'Trip' }, database)
    const child = await newChild(parent, 'Book flights')
    await expect(addSubtask(child, 'Too deep', database)).rejects.toThrow('top-level parent')
    await expect(addSubtask('missing', 'Orphan', database)).rejects.toThrow('top-level parent')
  })

  it('keeps children in the parent project and counts progress', async () => {
    const parent = await createTask({ title: 'Trip', projectId: 'p1' }, database)
    const child = await newChild(parent, 'Book flights')
    await newChild(parent, 'Pack')
    await updateTask(child, { projectId: 'other', parentId: null }, database)
    expect(await load(child)).toMatchObject({ projectId: 'p1', parentId: parent })
    await updateTask(parent, { projectId: 'p2' }, database)
    expect((await childrenOf(parent)).map((task) => task.projectId)).toEqual(['p2', 'p2'])
    await setTaskStatus(child, 'done', database)
    expect(subtaskProgress(await childrenOf(parent))).toEqual({ done: 1, total: 2 })
  })

  it('deletes the children and their files with the parent', async () => {
    const parent = await createTask({ title: 'Trip' }, database)
    const child = await newChild(parent, 'Book flights')
    const file = { name: 'a.txt', type: 'text/plain', size: 1, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }
    await addAttachments(child, [file], database)
    await purgeTask(parent, database)
    expect((await load(child)).deleted).toBeDefined()
    expect(await database.attachments.count()).toBe(0)
  })
})
