import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VaultDB } from '@/db/db'
import { createTask, updateTask } from '@/db/tasks'
import { purgeTasks, restoreTask, trashTask } from '@/db/trash'
import type { Task } from '@/db/types'
import { importVault } from './import'
import { mergeTask } from './merge'
import { exportFrom, freshDb } from './test-db'

// Contract for merging backups between devices. README.md («Fusión al importar»)
// describes these rules; changing any of them is a breaking change for users with several devices.

let laptop: VaultDB
let phone: VaultDB
let clock = 1_000

beforeEach(() => {
  laptop = freshDb()
  phone = freshDb()
  vi.spyOn(Date, 'now').mockImplementation(() => {
    clock += 1
    return clock
  })
})

afterEach(async () => {
  vi.restoreAllMocks()
  await Promise.all([laptop.delete(), phone.delete()])
})

async function copy(from: VaultDB, to: VaultDB): Promise<void> {
  await importVault(await exportFrom(from), 'merge', to)
}

async function syncBothWays(): Promise<void> {
  await copy(laptop, phone)
  await copy(phone, laptop)
}

async function both(id: string): Promise<Array<Task | undefined>> {
  return [await laptop.tasks.get(id), await phone.tasks.get(id)]
}

async function shared(title: string): Promise<string> {
  const id = await createTask({ title }, laptop)
  await copy(laptop, phone)
  return id
}

function byId(tasks: Task[]): Task[] {
  return tasks.toSorted((a, b) => a.id.localeCompare(b.id))
}

function sample(patch: Partial<Task>): Task {
  return {
    id: 't1',
    projectId: null,
    type: 'task',
    title: 'Local',
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
    ts: { title: { t: 10, d: 'a' } },
    updatedAt: 10,
    createdAt: 1,
    ...patch,
  }
}

describe('erasing for good is absorbing', () => {
  it('beats an edit made later on another device, whichever way the backups travel', async () => {
    const id = await shared('Doomed')
    await purgeTasks([id], laptop)
    await updateTask(id, { title: 'Edited after the purge' }, phone)
    await syncBothWays()
    const [onLaptop, onPhone] = await both(id)
    expect(onLaptop?.deleted).toBeDefined()
    expect(onPhone?.deleted).toBeDefined()
    expect([onLaptop?.title, onPhone?.title]).toEqual(['', ''])
  })

  it('keeps the local tombstone when both sides erased the task', () => {
    const local = sample({ deleted: { t: 5, d: 'a' } })
    const incoming = sample({ deleted: { t: 50, d: 'b' } })
    expect(mergeTask(local, incoming)).toBe(local)
  })
})

describe('the trash is just another field', () => {
  it('keeps both a move to the trash and a concurrent edit', async () => {
    const id = await shared('Draft')
    await trashTask(id, laptop)
    await updateTask(id, { title: 'Edited on phone' }, phone)
    await syncBothWays()
    for (const task of await both(id)) {
      expect(task?.trashedAt).not.toBeNull()
      expect(task?.title).toBe('Edited on phone')
      expect(task?.deleted).toBeUndefined()
    }
  })

  it('lets a later restore on another device win over the earlier trash', async () => {
    const id = await shared('Back again')
    await trashTask(id, laptop)
    await copy(laptop, phone)
    await restoreTask(id, phone)
    await syncBothWays()
    expect((await both(id)).map((task) => task?.trashedAt)).toEqual([null, null])
  })

  it('lets a later trash win over an earlier restore', async () => {
    const id = await shared('Gone again')
    await trashTask(id, phone)
    await restoreTask(id, phone)
    await trashTask(id, laptop)
    await syncBothWays()
    for (const task of await both(id)) {
      expect(task?.trashedAt).not.toBeNull()
    }
  })
})

describe('ties', () => {
  it('keeps the local value when the stamps are identical', () => {
    const local = sample({ title: 'Mine' })
    const incoming = sample({ title: 'Theirs' })
    expect(mergeTask(local, incoming)).toBe(local)
  })

  it('breaks equal times by device id', () => {
    const local = sample({ title: 'From a', ts: { title: { t: 10, d: 'a' } } })
    const incoming = sample({ title: 'From b', ts: { title: { t: 10, d: 'b' } } })
    expect(mergeTask(local, incoming).title).toBe('From b')
    expect(mergeTask(incoming, local).title).toBe('From b')
  })
})

describe('convergence', () => {
  it('leaves both devices with the same data after syncing both ways', async () => {
    const kept = await shared('Kept')
    const trashed = await shared('Trashed')
    const erased = await shared('Erased')
    await updateTask(kept, { title: 'Renamed on laptop', priority: 2 }, laptop)
    await updateTask(kept, { status: 'doing', tags: ['phone'] }, phone)
    await trashTask(trashed, phone)
    await updateTask(trashed, { notes: 'Notes from laptop' }, laptop)
    await purgeTasks([erased], phone)
    await updateTask(erased, { title: 'Too late' }, laptop)
    await createTask({ title: 'New on phone' }, phone)
    await syncBothWays()
    expect(byId(await laptop.tasks.toArray())).toEqual(byId(await phone.tasks.toArray()))
  })
})
