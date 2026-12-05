import { afterEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'
import { getDeviceId } from './device'
import type { Task } from './types'

let db: VaultDB

afterEach(async () => {
  await db.delete()
})

describe('VaultDB', () => {
  it('stores tasks and queries them by index', async () => {
    db = new VaultDB(`test-${crypto.randomUUID()}`)
    const task: Task = {
      id: crypto.randomUUID(),
      projectId: null,
      type: 'task',
      title: 'First task',
      notes: '',
      status: 'todo',
      completedAt: null,
      dueDate: '2026-12-01',
      priority: 1,
      tags: ['home'],
      order: 'a0',
      parentId: null,
      trashedAt: null,
      ts: {},
      updatedAt: Date.now(),
      createdAt: Date.now(),
    }
    await db.tasks.add(task)
    expect(await db.tasks.where('status').equals('todo').count()).toBe(1)
    expect(await db.tasks.where('tags').equals('home').first()).toMatchObject({ title: 'First task' })
  })

  it('creates the device id only once', async () => {
    db = new VaultDB(`test-${crypto.randomUUID()}`)
    const a = await getDeviceId(db)
    const b = await getDeviceId(db)
    expect(a).toBe(b)
    expect(a).toMatch(/^[0-9a-f-]{36}$/u)
  })
})
