import type { Task } from '@/db/types'

const NO_DUE = '9999-99-99'

export function compareTasks(a: Task, b: Task): number {
  const dueA = a.dueDate ?? NO_DUE
  const dueB = b.dueDate ?? NO_DUE
  if (dueA !== dueB) {
    return dueA < dueB ? -1 : 1
  }
  if (a.order !== b.order) {
    return a.order < b.order ? -1 : 1
  }
  if (a.id === b.id) {
    return 0
  }
  return a.id < b.id ? -1 : 1
}

type Compare = (a: Task, b: Task) => number

export function orderedIndex(ordered: readonly Task[], task: Task, compare: Compare = compareTasks): number {
  let low = 0
  let high = ordered.length
  while (low < high) {
    const middle = (low + high) >>> 1
    const current = ordered[middle]
    if (current !== undefined && compare(current, task) < 0) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

export function removeOrdered(ordered: Task[], task: Task, compare: Compare = compareTasks): void {
  const index = orderedIndex(ordered, task, compare)
  if (ordered[index]?.id === task.id) {
    ordered.splice(index, 1)
  }
}

export function insertOrdered(ordered: Task[], task: Task, compare: Compare = compareTasks): void {
  ordered.splice(orderedIndex(ordered, task, compare), 0, task)
}
