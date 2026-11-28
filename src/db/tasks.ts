import { generateKeyBetween } from 'fractional-indexing'
import { db, type VaultDB } from './db'
import { newStamp, stampAll } from './stamps'
import { emitTasksWritten } from './task-events'
import { allocateTaskId } from './task-ids'
import { TASK_FIELDS, type Priority, type Task, type TaskField, type TaskStatus, type TaskType } from './types'

export interface NewTask {
  title: string
  type?: TaskType
  projectId?: string | null
  dueDate?: string | null
  priority?: Priority
  tags?: string[]
}

export type TaskPatch = Partial<Pick<Task, TaskField>>

export async function createTask(input: NewTask, database: VaultDB = db): Promise<string> {
  const stamp = await newStamp(database)
  const created = await database.transaction('rw', database.tasks, async () => {
    const last = await database.tasks.where('order').above('').last()
    const task: Task = {
      id: await allocateTaskId(database.tasks),
      projectId: input.projectId ?? null,
      type: input.type ?? 'task',
      title: input.title.trim(),
      notes: '',
      status: 'todo',
      completedAt: null,
      dueDate: input.dueDate ?? null,
      priority: input.priority ?? 0,
      tags: input.tags ?? [],
      order: generateKeyBetween(last?.order ?? null, null),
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

export async function updateTask(id: string, patch: TaskPatch, database: VaultDB = db): Promise<void> {
  const fields = TASK_FIELDS.filter((field) => field in patch)
  if (fields.length === 0) {
    return
  }
  const stamp = await newStamp(database)
  const updated = await database.transaction('rw', database.tasks, async () => {
    const current = await database.tasks.get(id)
    if (current === undefined || current.deleted !== undefined) {
      return null
    }
    const next: Task = {
      ...current,
      ...patch,
      ts: { ...current.ts, ...stampAll(fields, stamp) },
      updatedAt: stamp.t,
    }
    await database.tasks.put(next)
    return next
  })
  if (updated !== null) {
    emitTasksWritten(database, [updated])
  }
}

export function setTaskStatus(id: string, status: TaskStatus, database: VaultDB = db): Promise<void> {
  return updateTask(id, { status, completedAt: status === 'done' ? Date.now() : null }, database)
}

export function setTaskDone(id: string, done: boolean, database: VaultDB = db): Promise<void> {
  return setTaskStatus(id, done ? 'done' : 'todo', database)
}

export async function deleteTask(id: string, database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  const tombstone: Task = {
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
    ts: {},
    deleted: stamp,
    updatedAt: stamp.t,
    createdAt: 0,
  }
  await database.tasks.put(tombstone)
  emitTasksWritten(database, [tombstone])
}
