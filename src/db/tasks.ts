import { generateKeyBetween } from 'fractional-indexing'
import { db, type VaultDB } from './db'
import { newStamp, stampAll } from './stamps'
import { emitTasksWritten } from './task-events'
import { allocateTaskId } from './task-ids'
import {
  TASK_FIELDS,
  type Priority,
  type Stamp,
  type Task,
  type TaskField,
  type TaskStatus,
  type TaskType,
} from './types'

export interface NewTask {
  title: string
  type?: TaskType
  projectId?: string | null
  dueDate?: string | null
  priority?: Priority
  tags?: string[]
  parentId?: string | null
}

export type TaskPatch = Partial<Pick<Task, TaskField>>

async function resolveParent(database: VaultDB, parentId: string | null | undefined): Promise<Task | null> {
  if (parentId === null || parentId === undefined) {
    return null
  }
  const parent = await database.tasks.get(parentId)
  if (parent === undefined || parent.deleted !== undefined || parent.parentId !== null) {
    throw new Error('Subtasks need an existing top-level parent task')
  }
  return parent
}

export async function createTask(input: NewTask, database: VaultDB = db): Promise<string> {
  const stamp = await newStamp(database)
  const created = await database.transaction('rw', database.tasks, async () => {
    const parent = await resolveParent(database, input.parentId)
    const last = await database.tasks.where('order').above('').last()
    const task: Task = {
      id: await allocateTaskId(database.tasks),
      projectId: parent === null ? (input.projectId ?? null) : parent.projectId,
      type: input.type ?? 'task',
      title: input.title.trim(),
      notes: '',
      status: 'todo',
      completedAt: null,
      dueDate: input.dueDate ?? null,
      priority: input.priority ?? 0,
      tags: input.tags ?? [],
      order: generateKeyBetween(last?.order ?? null, null),
      parentId: parent?.id ?? null,
      ts: stampAll(TASK_FIELDS, stamp),
      updatedAt: stamp.t,
      createdAt: stamp.t,
    }
    await database.tasks.add(task)
    return task
  })
  emitTasksWritten(database, [created])
  return created.id
}

function applyPatch(current: Task, patch: TaskPatch, stamp: Stamp): Task | null {
  const allowed: TaskPatch = { ...patch }
  delete allowed.parentId
  if (current.parentId !== null) {
    delete allowed.projectId
  }
  const fields = TASK_FIELDS.filter((field) => field in allowed)
  if (fields.length === 0) {
    return null
  }
  return { ...current, ...allowed, ts: { ...current.ts, ...stampAll(fields, stamp) }, updatedAt: stamp.t }
}

async function moveChildren(database: VaultDB, parent: Task, stamp: Stamp): Promise<Task[]> {
  const children = await database.tasks.where('parentId').equals(parent.id).toArray()
  const moved = children
    .filter((child) => child.deleted === undefined && child.projectId !== parent.projectId)
    .map((child) => applyPatchForChild(child, parent.projectId, stamp))
  await database.tasks.bulkPut(moved)
  return moved
}

function applyPatchForChild(child: Task, projectId: string | null, stamp: Stamp): Task {
  return { ...child, projectId, ts: { ...child.ts, projectId: stamp }, updatedAt: stamp.t }
}

export function updateTask(id: string, patch: TaskPatch, database: VaultDB = db): Promise<void> {
  return updateTaskWith(id, () => patch, database)
}

export async function updateTaskWith(
  id: string,
  makePatch: (current: Task) => TaskPatch | null,
  database: VaultDB = db,
): Promise<void> {
  const stamp = await newStamp(database)
  const written = await database.transaction('rw', database.tasks, async () => {
    const current = await database.tasks.get(id)
    if (current === undefined || current.deleted !== undefined) {
      return []
    }
    const patch = makePatch(current)
    const next = patch === null ? null : applyPatch(current, patch, stamp)
    if (next === null) {
      return []
    }
    await database.tasks.put(next)
    const moved = next.projectId === current.projectId ? [] : await moveChildren(database, next, stamp)
    return [next, ...moved]
  })
  if (written.length > 0) {
    emitTasksWritten(database, written)
  }
}

export function setTaskStatus(id: string, status: TaskStatus, database: VaultDB = db): Promise<void> {
  return updateTask(id, { status, completedAt: status === 'done' ? Date.now() : null }, database)
}

export function setTaskDone(id: string, done: boolean, database: VaultDB = db): Promise<void> {
  return setTaskStatus(id, done ? 'done' : 'todo', database)
}

function tombstone(id: string, stamp: Stamp): Task {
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
    ts: {},
    deleted: stamp,
    updatedAt: stamp.t,
    createdAt: 0,
  }
}

export async function deleteTask(id: string, database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  const tables = [database.tasks, database.attachments, database.attachmentData]
  const removed = await database.transaction('rw', tables, async () => {
    const childIds = await database.tasks.where('parentId').equals(id).primaryKeys()
    const ids = [id, ...childIds]
    const attachmentIds = await database.attachments.where('taskId').anyOf(ids).primaryKeys()
    await database.attachmentData.bulkDelete(attachmentIds)
    await database.attachments.bulkDelete(attachmentIds)
    const tombstones = ids.map((taskId) => tombstone(taskId, stamp))
    await database.tasks.bulkPut(tombstones)
    return tombstones
  })
  emitTasksWritten(database, removed)
}
