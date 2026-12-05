import { EMPTY_FILTER, type TaskFilter } from './task-filter'

let last: { viewKey: string; filter: TaskFilter } | null = null
let returning = false

export function rememberFilter(viewKey: string, filter: TaskFilter): void {
  last = { viewKey, filter }
}

export function markLeftForTask(): void {
  returning = true
}

export function initialFilter(viewKey: string): TaskFilter {
  return returning && last?.viewKey === viewKey ? last.filter : EMPTY_FILTER
}

export function finishReturn(): void {
  returning = false
}
