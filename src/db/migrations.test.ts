import { Dexie } from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'

const name = `test-migration-${crypto.randomUUID()}`

afterEach(async () => {
  await Dexie.delete(name)
})

describe('migration to version 2', () => {
  it('adds type and creation time to existing tasks', async () => {
    const legacy = new Dexie(name)
    legacy
      .version(1)
      .stores({ tasks: 'id, projectId, status, dueDate, order, updatedAt, *tags', projects: 'id', meta: 'key' })
    await legacy
      .table('tasks')
      .add({ id: 'legacy', title: 'Legacy task', status: 'todo', tags: [], order: 'a0', updatedAt: 1234 })
    legacy.close()

    const database = new VaultDB(name)
    const migrated = await database.tasks.get('legacy')
    database.close()
    expect(migrated).toMatchObject({ type: 'task', createdAt: 1234, title: 'Legacy task' })
  })
})

describe('migration to version 4', () => {
  it('turns checklist subtasks into child tasks of the same project', async () => {
    const legacy = new Dexie(name)
    legacy.version(3).stores({
      tasks: 'id, projectId, type, status, dueDate, order, updatedAt, *tags',
      projects: 'id, order, updatedAt',
      meta: 'key',
      attachments: 'id, taskId',
      attachmentData: 'id',
    })
    await legacy.table('tasks').add({
      id: 'aaaaaa00-0000-4000-8000-000000000000',
      projectId: 'p1',
      title: 'Trip',
      status: 'todo',
      tags: [],
      order: 'a0',
      updatedAt: 1,
      ts: { subtasks: { t: 1, d: 'x' } },
      subtasks: [
        { id: 's1', title: 'Book flights', done: true },
        { id: 's2', title: 'Pack', done: false },
      ],
    })
    legacy.close()

    const database = new VaultDB(name)
    const parent = await database.tasks.get('aaaaaa00-0000-4000-8000-000000000000')
    const children = await database.tasks
      .where('parentId')
      .equals('aaaaaa00-0000-4000-8000-000000000000')
      .sortBy('order')
    database.close()
    expect(parent).toMatchObject({ parentId: null })
    expect(parent).not.toHaveProperty('subtasks')
    expect(parent?.ts).toEqual({})
    expect(children.map((child) => [child.title, child.status, child.projectId, child.completedAt !== null])).toEqual([
      ['Book flights', 'done', 'p1', true],
      ['Pack', 'todo', 'p1', false],
    ])
    expect(children[0]?.order.localeCompare('a0')).toBe(1)
  })
})

describe('migration to version 5', () => {
  it('marks every existing task as not deleted and indexes deleted ones', async () => {
    const legacy = new Dexie(name)
    legacy.version(4).stores({
      tasks: 'id, projectId, type, status, dueDate, order, updatedAt, *tags, parentId',
      projects: 'id, order, updatedAt',
      meta: 'key',
      attachments: 'id, taskId',
      attachmentData: 'id',
    })
    await legacy.table('tasks').add({ id: 't1', title: 'Old', parentId: null, order: 'a0', updatedAt: 1, ts: {} })
    legacy.close()

    const database = new VaultDB(name)
    const task = await database.tasks.get('t1')
    const trashed = await database.tasks.where('trashedAt').above(0).count()
    database.close()
    expect(task).toMatchObject({ title: 'Old', trashedAt: null })
    expect(trashed).toBe(0)
  })
})
