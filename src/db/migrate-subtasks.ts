import type { Transaction } from 'dexie'
import { generateKeyBetween } from 'fractional-indexing'
import { stampAll } from './stamps'
import { idPrefix } from './task-ids'
import { type LegacySubtask, type MetaEntry, type Stamp, TASK_FIELDS, type Task } from './types'

type StoredTask = Omit<Task, 'ts'> & { ts?: Partial<Record<string, Stamp>>; subtasks?: LegacySubtask[] }

function childOf(parent: StoredTask, subtask: LegacySubtask, id: string, order: string, stamp: Stamp): Task {
  return {
    id,
    projectId: parent.projectId,
    type: 'task',
    title: subtask.title,
    notes: '',
    status: subtask.done ? 'done' : 'todo',
    completedAt: subtask.done ? stamp.t : null,
    dueDate: null,
    priority: 0,
    tags: [],
    order,
    parentId: parent.id,
    trashedAt: null,
    ts: stampAll(TASK_FIELDS, stamp),
    updatedAt: stamp.t,
    createdAt: stamp.t,
  }
}

async function migrationStamp(tx: Transaction): Promise<Stamp> {
  const device = await tx.table<MetaEntry, string>('meta').get('deviceId')
  return { t: Date.now(), d: typeof device?.value === 'string' ? device.value : 'migration' }
}

function freeId(used: Set<string>): string {
  let id = crypto.randomUUID()
  while (used.has(idPrefix(id))) {
    id = crypto.randomUUID()
  }
  used.add(idPrefix(id))
  return id
}

export async function convertChecklists(tx: Transaction): Promise<void> {
  const tasks = tx.table<StoredTask, string>('tasks')
  const stamp = await migrationStamp(tx)
  const all = await tasks.toArray()
  const used = new Set(all.map((task) => idPrefix(task.id)))
  let order = (await tasks.orderBy('order').last())?.order ?? null
  const children: Task[] = []
  for (const parent of all.filter((task) => task.deleted === undefined)) {
    for (const subtask of parent.subtasks ?? []) {
      order = generateKeyBetween(order, null)
      children.push(childOf(parent, subtask, freeId(used), order, stamp))
    }
  }
  await tasks.bulkAdd(children)
  await tasks.toCollection().modify((task) => {
    task.parentId ??= null
    delete task.subtasks
    if (task.ts !== undefined) {
      delete task.ts.subtasks
    }
  })
}
