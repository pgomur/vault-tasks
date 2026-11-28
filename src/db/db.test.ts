import { afterEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'
import { getDeviceId } from './device'
import type { Task } from './types'

let db: VaultDB

afterEach(async () => {
  await db.delete()
})

describe('VaultDB', () => {
  it('guarda y consulta tareas por índice', async () => {
    db = new VaultDB(`test-${crypto.randomUUID()}`)
    const task: Task = {
      id: crypto.randomUUID(),
      projectId: null,
      title: 'Primera tarea',
      notes: '',
      status: 'todo',
      completedAt: null,
      dueDate: '2026-12-01',
      priority: 1,
      tags: ['casa'],
      order: 'a0',
      ts: {},
      updatedAt: Date.now(),
    }
    await db.tasks.add(task)
    expect(await db.tasks.where('status').equals('todo').count()).toBe(1)
    expect(await db.tasks.where('tags').equals('casa').first()).toMatchObject({ title: 'Primera tarea' })
  })

  it('crea el deviceId una sola vez', async () => {
    db = new VaultDB(`test-${crypto.randomUUID()}`)
    const a = await getDeviceId(db)
    const b = await getDeviceId(db)
    expect(a).toBe(b)
    expect(a).toMatch(/^[0-9a-f-]{36}$/u)
  })
})
