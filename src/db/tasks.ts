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
  if (parent === undefined || parent.deleted !== undefined || parent.trashedAt !== null || parent.parentId !== null) {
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
      trashedAt: null,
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
  delete allowed.trashedAt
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
  return updateTasksWith([id], () => patch, database)
}

export function updateTaskWith(
  id: string,
  makePatch: (current: Task) => TaskPatch | null,
  database: VaultDB = db,
): Promise<void> {
  return updateTasksWith([id], makePatch, database)
}

function editable(task: Task | undefined): task is Task {
  return task !== undefined && task.deleted === undefined && task.trashedAt === null
}

export async function updateTasksWith(
  ids: readonly string[],
  makePatch: (current: Task) => TaskPatch | null,
  database: VaultDB = db,
): Promise<void> {
  const stamp = await newStamp(database)
  const written = await database.transaction('rw', database.tasks, async () => {
    const changes = (await database.tasks.bulkGet([...ids]))
      .filter((task) => editable(task))
      .flatMap((current) => {
        const patch = makePatch(current)
        const next = patch === null ? null : applyPatch(current, patch, stamp)
        return next === null ? [] : [{ current, next }]
      })
    await database.tasks.bulkPut(changes.map((change) => change.next))
    const moved = await Promise.all(
      changes
        .filter((change) => change.next.projectId !== change.current.projectId)
        .map((change) => moveChildren(database, change.next, stamp)),
    )
    return [...changes.map((change) => change.next), ...moved.flat()]
  })
  if (written.length > 0) {
    emitTasksWritten(database, written)
  }
}

export function statusPatch(status: TaskStatus): TaskPatch {
  return { status, completedAt: status === 'done' ? Date.now() : null }
}

export function setTaskStatus(id: string, status: TaskStatus, database: VaultDB = db): Promise<void> {
  return updateTask(id, statusPatch(status), database)
}
