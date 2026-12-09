import { db, type VaultDB } from './db'
import { newStamp } from './stamps'
import { emitTasksWritten } from './task-events'
import type { Stamp, Task } from './types'

export const TRASH_DAYS = 30
const DAY_MS = 86_400_000

export function trashExpiry(trashedAt: number): number {
  return trashedAt + TRASH_DAYS * DAY_MS
}

export function trashDaysLeft(trashedAt: number, now: number): number {
  return Math.max(0, Math.ceil((trashExpiry(trashedAt) - now) / DAY_MS))
}

function withTrash(task: Task, trashedAt: number | null, stamp: Stamp): Task {
  return { ...task, trashedAt, ts: { ...task.ts, trashedAt: stamp }, updatedAt: stamp.t }
}

export function tombstone(id: string, stamp: Stamp): Task {
  return {
    id,
    projectId: null,
    type: 'task',
    title: '',
    notes: '',
    status: 'todo',
    completedAt: null,
    dueDate: null,
    priority: 0,
    tags: [],
    order: '',
    parentId: null,
    trashedAt: null,
    ts: {},
    deleted: stamp,
    updatedAt: stamp.t,
    createdAt: 0,
  }
}

function isLive(task: Task | undefined): task is Task {
  return task !== undefined && task.deleted === undefined
}

async function liveChildren(database: VaultDB, parentId: string): Promise<Task[]> {
  const children = await database.tasks.where('parentId').equals(parentId).toArray()
  return children.filter((child) => isLive(child))
}

function unique(tasks: readonly Task[]): Task[] {
  return [...new Map(tasks.map((task) => [task.id, task])).values()]
}

async function trashTargets(database: VaultDB, task: Task): Promise<Task[]> {
  const children = await liveChildren(database, task.id)
  return [task, ...children.filter((child) => child.trashedAt === null)]
}

export function trashTask(id: string, database: VaultDB = db): Promise<void> {
  return trashTasks([id], database)
}

export async function trashTasks(ids: readonly string[], database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  const written = await database.transaction('rw', database.tasks, async () => {
    const tasks = (await database.tasks.bulkGet([...ids])).filter(
      (task): task is Task => isLive(task) && task.trashedAt === null,
    )
    const targets = unique((await Promise.all(tasks.map((task) => trashTargets(database, task)))).flat())
    const trashed = targets.map((item) => withTrash(item, stamp.t, stamp))
    await database.tasks.bulkPut(trashed)
    return trashed
  })
  if (written.length > 0) {
    emitTasksWritten(database, written)
  }
}

async function restoreTargets(database: VaultDB, task: Task): Promise<Task[]> {
  if (task.parentId === null) {
    const children = await liveChildren(database, task.id)
    return [task, ...children.filter((child) => child.trashedAt === task.trashedAt)]
  }
  const parent = await database.tasks.get(task.parentId)
  return isLive(parent) && parent.trashedAt !== null ? [task, parent] : [task]
}

export function restoreTask(id: string, database: VaultDB = db): Promise<void> {
  return restoreTasks([id], database)
}

export async function restoreTasks(ids: readonly string[], database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  const written = await database.transaction('rw', database.tasks, async () => {
    const tasks = (await database.tasks.bulkGet([...ids])).filter(
      (task): task is Task => isLive(task) && task.trashedAt !== null,
    )
    const targets = unique((await Promise.all(tasks.map((task) => restoreTargets(database, task)))).flat())
    const restored = targets.map((item) => withTrash(item, null, stamp))
    await database.tasks.bulkPut(restored)
    return restored
  })
  if (written.length > 0) {
    emitTasksWritten(database, written)
  }
}

export async function purgeTasks(ids: readonly string[], database: VaultDB = db): Promise<void> {
  if (ids.length === 0) {
    return
  }
  const stamp = await newStamp(database)
  const tables = [database.tasks, database.attachments, database.attachmentData]
  const removed = await database.transaction('rw', tables, async () => {
    const childIds = await database.tasks.where('parentId').anyOf(ids).primaryKeys()
    const targets = await database.tasks.bulkGet([...new Set([...ids, ...childIds])])
    const live = targets.filter((task) => isLive(task)).map((task) => task.id)
    const attachmentIds = await database.attachments.where('taskId').anyOf(live).primaryKeys()
    await database.attachmentData.bulkDelete(attachmentIds)
    await database.attachments.bulkDelete(attachmentIds)
    const tombstones = live.map((taskId) => tombstone(taskId, stamp))
    await database.tasks.bulkPut(tombstones)
    return tombstones
  })
  if (removed.length > 0) {
    emitTasksWritten(database, removed)
  }
}

export function purgeTask(id: string, database: VaultDB = db): Promise<void> {
  return purgeTasks([id], database)
}

export async function emptyTrash(database: VaultDB = db): Promise<void> {
  const ids = await database.tasks.where('trashedAt').above(0).primaryKeys()
  await purgeTasks(ids, database)
}

export async function purgeExpiredTrash(now: number, database: VaultDB = db): Promise<void> {
  const ids = await database.tasks
    .where('trashedAt')
    .below(now - TRASH_DAYS * DAY_MS)
    .primaryKeys()
  await purgeTasks(ids, database)
}
