import type { Task, TaskStatus } from '@/db/types'
import { addDays, localDayRange, toISODate } from '@/lib/dates'

export interface DayFlow {
  date: string
  created: number
  completed: number
}

export type OpenStatus = Exclude<TaskStatus, 'done'>

export const OPEN_STATUSES: readonly OpenStatus[] = ['todo', 'doing', 'review']

export interface StatusRow {
  status: OpenStatus
  count: number
}

function tally(counts: Map<string, number>, time: number | null, start: number): void {
  if (time !== null && time >= start) {
    const day = toISODate(new Date(time))
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
}

export function flowByDay(tasks: readonly Task[], today: string, days: number): DayFlow[] {
  const first = addDays(today, 1 - days)
  const [start] = localDayRange(first)
  const created = new Map<string, number>()
  const completed = new Map<string, number>()
  for (const task of tasks) {
    tally(created, task.createdAt, start)
    tally(completed, task.status === 'done' ? task.completedAt : null, start)
  }
  let createdSoFar = 0
  let completedSoFar = 0
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(first, index)
    createdSoFar += created.get(date) ?? 0
    completedSoFar += completed.get(date) ?? 0
    return { date, created: createdSoFar, completed: completedSoFar }
  })
}

export function statusRows(pending: readonly Task[]): StatusRow[] {
  const counts = new Map<TaskStatus, number>()
  for (const task of pending) {
    counts.set(task.status, (counts.get(task.status) ?? 0) + 1)
  }
  return OPEN_STATUSES.map((status) => ({ status, count: counts.get(status) ?? 0 }))
}
