import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addAttachments, listAttachments } from './attachments'
import { VaultDB } from './db'
import { createTask, updateTask } from './tasks'
import {
  TRASH_DAYS,
  emptyTrash,
  purgeExpiredTrash,
  purgeTask,
  restoreTask,
  trashDaysLeft,
  trashExpiry,
  trashTask,
} from './trash'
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

function note(text: string): Parameters<typeof addAttachments>[1][number] {
  return {
    name: 'note.txt',
    type: 'text/plain',
    size: text.length,
    arrayBuffer: () => Promise.resolve(new TextEncoder().encode(text).buffer),
  }
}

async function family(): Promise<{ parent: string; child: string }> {
  const parent = await createTask({ title: 'Trip', tags: ['travel'] }, database)
  const child = await createTask({ title: 'Pack', parentId: parent }, database)
  return { parent, child }
}

describe('moving tasks to the trash', () => {
  it('keeps the content, files and subtasks of a deleted task and blocks edits', async () => {
    const { parent, child } = await family()
    await addAttachments(parent, [note('passport')], database)
    await trashTask(parent, database)
    await updateTask(parent, { title: 'Changed' }, database)
    const trashed = await load(parent)
    expect(trashed.title).toBe('Trip')
    expect(trashed.tags).toEqual(['travel'])
    expect(trashed.trashedAt).not.toBeNull()
    expect(trashed.ts.trashedAt).toBeDefined()
    expect((await load(child)).trashedAt).toBe(trashed.trashedAt)
    expect(await listAttachments(parent, database)).toHaveLength(1)
    expect(await addAttachments(parent, [note('more')], database)).toEqual({ added: 0, tooLarge: [] })
    await expect(createTask({ title: 'New', parentId: parent }, database)).rejects.toThrow(
      'Subtasks need an existing top-level parent task',
    )
  })

  it('restores a task with the subtasks deleted with it, but not those deleted before', async () => {
    const { parent, child } = await family()
    const earlier = await createTask({ title: 'Visa', parentId: parent }, database)
    await trashTask(earlier, database)
    await database.tasks.update(earlier, { trashedAt: 1 })
    await trashTask(parent, database)
    await restoreTask(parent, database)
    expect((await load(parent)).trashedAt).toBeNull()
    expect((await load(child)).trashedAt).toBeNull()
    expect((await load(earlier)).trashedAt).not.toBeNull()
  })

  it('restoring a subtask also brings back its deleted parent alone', async () => {
    const { parent, child } = await family()
    const sibling = await createTask({ title: 'Book', parentId: parent }, database)
    await trashTask(parent, database)
    await restoreTask(child, database)
    expect((await load(child)).trashedAt).toBeNull()
    expect((await load(parent)).trashedAt).toBeNull()
    expect((await load(sibling)).trashedAt).not.toBeNull()
  })
})

describe('erasing deleted tasks', () => {
  it('erases a task, its subtasks and its files for good', async () => {
    const { parent, child } = await family()
    await addAttachments(child, [note('list')], database)
    await trashTask(parent, database)
    await purgeTask(parent, database)
    const tombstones = await Promise.all([load(parent), load(child)])
    expect(tombstones.map((tombstone) => [tombstone.title, tombstone.deleted !== undefined])).toEqual([
      ['', true],
      ['', true],
    ])
    expect(await database.attachments.count()).toBe(0)
    expect(await database.attachmentData.count()).toBe(0)
  })

  it('empties only the deleted tasks', async () => {
    const kept = await createTask({ title: 'Kept' }, database)
    const gone = await createTask({ title: 'Gone' }, database)
    await trashTask(gone, database)
    await emptyTrash(database)
    expect((await load(kept)).title).toBe('Kept')
    expect((await load(gone)).deleted).toBeDefined()
  })

  it(`erases on its own what was deleted more than ${TRASH_DAYS} days ago`, async () => {
    const old = await createTask({ title: 'Old' }, database)
    const recent = await createTask({ title: 'Recent' }, database)
    await trashTask(old, database)
    await trashTask(recent, database)
    const trashedAt = Number((await load(recent)).trashedAt)
    await database.tasks.update(old, { trashedAt: trashedAt - TRASH_DAYS * 86_400_000 - 1 })
    await purgeExpiredTrash(trashedAt, database)
    expect((await load(old)).deleted).toBeDefined()
    expect((await load(recent)).title).toBe('Recent')
    expect(trashExpiry(0)).toBe(TRASH_DAYS * 86_400_000)
  })
})

describe('days left before erasing', () => {
  it('counts whole days that remain, rounding up, and never goes below zero', () => {
    const day = 86_400_000
    expect(trashDaysLeft(0, 0)).toBe(TRASH_DAYS)
    expect(trashDaysLeft(0, day / 2)).toBe(TRASH_DAYS)
    expect(trashDaysLeft(0, (TRASH_DAYS - 1) * day)).toBe(1)
    expect(trashDaysLeft(0, (TRASH_DAYS - 0.5) * day)).toBe(1)
    expect(trashDaysLeft(0, TRASH_DAYS * day)).toBe(0)
    expect(trashDaysLeft(0, (TRASH_DAYS + 3) * day)).toBe(0)
  })
})
