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
