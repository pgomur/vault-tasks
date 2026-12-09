import { describe, expect, it } from 'vitest'
import { addAttachments } from '@/db/attachments'
import { createProject } from '@/db/projects'
import { createTask } from '@/db/tasks'
import { eraseEverything } from './erase-all'
import { freshDb, textFile } from './test-db'

class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>()
  readonly writes: string[] = []

  get length(): number {
    return this.items.size
  }

  clear(): void {
    this.items.clear()
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  key(index: number): string | null {
    return [...this.items.keys()][index] ?? null
  }

  removeItem(key: string): void {
    this.items.delete(key)
  }

  setItem(key: string, value: string): void {
    this.writes.push(key)
    this.items.set(key, value)
  }
}

describe('erase everything', () => {
  it('removes every task, project, file and setting of the app, and nothing else', async () => {
    const database = freshDb()
    const task = await createTask({ title: 'Secret plan' }, database)
    await createProject({ name: 'Home', color: 'blue' }, database)
    await addAttachments(task, [textFile('a.txt', 'alpha')], database)
    await database.meta.put({ key: 'lastExportAt', value: 1 })
    const storage = new MemoryStorage()
    storage.setItem('vault-tasks:theme', 'dark')
    storage.setItem('vault-tasks:home-settings', '{}')
    storage.setItem('other-app', 'keep')
    await eraseEverything(database, storage)
    await database.open()
    expect(await database.tasks.count()).toBe(0)
    expect(await database.projects.count()).toBe(0)
    expect(await database.attachments.count()).toBe(0)
    expect(await database.attachmentData.count()).toBe(0)
    expect(await database.meta.count()).toBe(0)
    expect([storage.length, storage.getItem('other-app')]).toEqual([1, 'keep'])
    expect(storage.writes).toContain('vault-tasks:erased')
    await database.delete()
  })
})
