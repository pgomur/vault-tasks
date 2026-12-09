import { useSyncExternalStore } from 'react'
import { db } from '@/db/db'
import { onTasksWritten } from '@/db/task-events'
import { purgeExpiredTrash } from '@/db/trash'
import type { Task } from '@/db/types'
import { type TaskAggregates, cloneAggregates, contribute, emptyAggregates } from './task-aggregates'
import { insertSorted, toHex } from '@/features/tasks/keys/task-key'
import { type TaskIndex, compareDone, compareTrashed, indexTasks } from './task-index'
import { ChildIndex } from './task-children'
import { compareTasks, insertOrdered, removeOrdered } from './task-order'

export interface TaskSnapshot {
  index: TaskIndex
  byId: ReadonlyMap<string, Task>
  sortedHex: readonly string[]
  idsVersion: number
  aggregates: TaskAggregates
  childrenOf: (parentId: string) => Task[]
}

const CHANNEL_NAME = 'vault-tasks:tasks'
const listeners = new Set<() => void>()
const byId = new Map<string, Task>()
const children = new ChildIndex()
const sortedHex: string[] = []
let pending: Task[] = []
let done: Task[] = []
let trashed: Task[] = []
let aggregates = emptyAggregates()
let idsVersion = 0
let snapshot: TaskSnapshot | undefined
let publishedSorted: readonly string[] = []
let publishedVersion = -1
let loading: Promise<void> | null = null

function publish(): void {
  if (publishedVersion !== idsVersion) {
    publishedSorted = [...sortedHex]
    publishedVersion = idsVersion
  }
  snapshot = {
    index: { pending: [...pending], done: [...done], trashed: [...trashed] },
    byId,
    sortedHex: publishedSorted,
    idsVersion,
    aggregates: cloneAggregates(aggregates),
    childrenOf: (parentId) => children.childrenOf(parentId, byId),
  }
  for (const listener of listeners) {
    listener()
  }
}

function listFor(task: Task): Task[] | null {
  if (task.deleted !== undefined) {
    return null
  }
  if (task.trashedAt !== null) {
    return trashed
  }
  return task.status === 'done' ? done : pending
}

function compareFor(list: Task[]): (a: Task, b: Task) => number {
  if (list === trashed) {
    return compareTrashed
  }
  return list === done ? compareDone : compareTasks
}

function replace(task: Task): boolean {
  const previous = byId.get(task.id)
  if (previous === undefined) {
    insertSorted(sortedHex, toHex(task.id))
  } else {
    const list = listFor(previous)
    if (list !== null) {
      removeOrdered(list, previous, compareFor(list))
    }
    contribute(aggregates, previous, -1)
  }
  children.replace(previous, task)
  if (task.deleted === undefined) {
    byId.set(task.id, task)
  } else {
    byId.delete(task.id)
  }
  const list = listFor(task)
  if (list !== null) {
    insertOrdered(list, task, compareFor(list))
  }
  contribute(aggregates, task, 1)
  return previous === undefined
}

function applyTaskChanges(changed: readonly Task[]): void {
  let added = false
  for (const task of changed) {
    added = replace(task) || added
  }
  if (added) {
    idsVersion += 1
  }
  if (snapshot !== undefined) {
    publish()
  }
}

async function load(): Promise<void> {
  await purgeExpiredTrash(Date.now()).catch(() => null)
  const all = await db.tasks.toArray()
  const index = indexTasks(all)
  pending = [...index.pending]
  done = [...index.done]
  trashed = [...index.trashed]
  aggregates = emptyAggregates()
  byId.clear()
  for (const task of all) {
    if (task.deleted === undefined) {
      byId.set(task.id, task)
    }
    contribute(aggregates, task, 1)
  }
  children.reset(all)
  sortedHex.splice(0, sortedHex.length, ...all.map((task) => toHex(task.id)).toSorted())
  idsVersion += 1
  publish()
}

function isIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

async function refresh(ids: string[]): Promise<void> {
  const fresh = await db.tasks.bulkGet(ids)
  applyTaskChanges(fresh.filter((task): task is Task => task !== undefined))
}

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL_NAME)

const RELOAD_MESSAGE = 'reload'

function reload(): Promise<void> {
  loading = load()
  return loading
}

channel?.addEventListener('message', (event: MessageEvent<unknown>) => {
  if (event.data === RELOAD_MESSAGE) {
    void reload()
  } else if (isIdList(event.data)) {
    void refresh(event.data)
  }
})

export function reloadTasks(): Promise<void> {
  channel?.postMessage(RELOAD_MESSAGE)
  return reload()
}

onTasksWritten((database, tasks) => {
  if (database !== db) {
    return
  }
  applyTaskChanges(tasks)
  channel?.postMessage(tasks.map((task) => task.id))
})

export function subscribeTasks(listener: () => void): () => void {
  listeners.add(listener)
  loading ??= load()
  return () => {
    listeners.delete(listener)
  }
}

export function getTaskSnapshot(): TaskSnapshot | undefined {
  return snapshot
}

export function useTaskSnapshot(): TaskSnapshot | undefined {
  return useSyncExternalStore(subscribeTasks, getTaskSnapshot)
}
