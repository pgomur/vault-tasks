import type { Task } from '@/db/types'
import { compareTasks } from './task-order'

export interface TaskIndex {
  pending: readonly Task[]
  done: readonly Task[]
  trashed: readonly Task[]
}

export const NO_DUE = '9999-99-99'

export function dueKey(task: Task): string {
  return task.dueDate ?? NO_DUE
}

export function compareDone(a: Task, b: Task): number {
  const diff = (b.completedAt ?? 0) - (a.completedAt ?? 0)
  if (diff !== 0) {
    return diff
  }
  if (a.id === b.id) {
    return 0
  }
  return a.id < b.id ? -1 : 1
}

export function compareTrashed(a: Task, b: Task): number {
  const diff = (b.trashedAt ?? 0) - (a.trashedAt ?? 0)
  if (diff !== 0) {
    return diff
  }
  if (a.id === b.id) {
    return 0
  }
  return a.id < b.id ? -1 : 1
}

export function firstIndex(list: readonly Task[], predicate: (task: Task) => boolean): number {
  let low = 0
  let high = list.length
  while (low < high) {
    const middle = (low + high) >>> 1
    const task = list[middle]
    if (task !== undefined && !predicate(task)) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

export function indexTasks(tasks: Iterable<Task>): TaskIndex {
  const pending: Task[] = []
  const done: Task[] = []
  const trashed: Task[] = []
  for (const task of tasks) {
    if (task.deleted !== undefined) {
      continue
    }
    if (task.trashedAt === null) {
      ;(task.status === 'done' ? done : pending).push(task)
    } else {
      trashed.push(task)
    }
  }
  return {
    pending: pending.toSorted(compareTasks),
    done: done.toSorted(compareDone),
    trashed: trashed.toSorted(compareTrashed),
  }
}
