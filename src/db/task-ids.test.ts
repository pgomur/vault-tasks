import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { VaultDB } from './db'
import { allocateTaskId, idPrefix, scanForGap } from './task-ids'
import { createTask } from './tasks'
import type { Task } from './types'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u
const FIXED = '3f9a2c1d-0b4e-4c8a-9d2f-1a2b3c4d5e6f'

function id(prefix: string): string {
  return `${prefix}00-0000-4000-8000-000000000000`
}

describe('first free prefix search', () => {
  it('returns the starting prefix when it is free', () => {
    expect(scanForGap('3f9a2c', [id('3f9a2d')], true)).toEqual({ kind: 'found', prefix: '3f9a2c' })
  })

  it('skips consecutive taken prefixes', () => {
    expect(scanForGap('3f9a2c', [id('3f9a2c'), id('3f9a2d'), id('3f9a30')], true)).toEqual({
      kind: 'found',
      prefix: '3f9a2e',
    })
  })

  it('asks for the next page when no gap was found', () => {
    expect(scanForGap('3f9a2c', [id('3f9a2c')], false)).toEqual({ kind: 'continue', from: '3f9a2d' })
  })

  it('detects the end of the prefix space', () => {
    expect(scanForGap('ffffff', [id('ffffff')], true)).toEqual({ kind: 'overflow' })
  })
})

function placeholder(prefix: string): Task {
  return {
    id: id(prefix),
    projectId: null,
    type: 'task',
    title: prefix,
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
    ts: {},
    updatedAt: 0,
    createdAt: 0,
  }
}

describe('id allocation in the database', () => {
  let database: VaultDB

  beforeEach(async () => {
    database = new VaultDB(`test-${crypto.randomUUID()}`)
    await database.open()
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    await database.delete()
  })

  async function occupy(prefixes: string[]): Promise<void> {
    await database.tasks.bulkAdd(prefixes.map((prefix) => placeholder(prefix)))
  }

  it('walks several pages of taken prefixes', async () => {
    const taken = Array.from({ length: 200 }, (_, i) => (0x3f9a2c + i).toString(16))
    await occupy(taken)
    expect(idPrefix(await allocateTaskId(database.tasks, FIXED))).toBe((0x3f9a2c + 200).toString(16))
  })

  it('wraps around to the start when the end is taken', async () => {
    await occupy(['fffffe', 'ffffff', '000000'])
    const allocated = await allocateTaskId(database.tasks, `fffffe${FIXED.slice(6)}`)
    expect(idPrefix(allocated)).toBe('000001')
    expect(allocated).toMatch(UUID)
  })

  it('never stores two tasks with the same prefix even if randomness repeats the id', async () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(FIXED)
    const ids = [
      await createTask({ title: 'One' }, database),
      await createTask({ title: 'Two' }, database),
      await createTask({ title: 'Three' }, database),
    ]
    expect(ids.map((value) => idPrefix(value))).toEqual(['3f9a2c', '3f9a2d', '3f9a2e'])
    expect(ids.every((value) => UUID.test(value))).toBe(true)
  })
})
