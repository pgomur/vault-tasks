import type { Priority, Task, TaskStatus, TaskType } from '@/db/types'
import { parseKeyQuery } from '@/features/tasks/keys/task-key'
import { NO_PROJECT } from '@/features/tasks/shared/priority'
import { matchesSearch, normalizeSearch } from '@/features/tasks/shared/search'

export type StatusFacet = TaskStatus | 'trashed'

export function statusFacet(task: Task): StatusFacet {
  return task.trashedAt === null ? task.status : 'trashed'
}

export interface TaskFilter {
  text: string
  statuses: readonly StatusFacet[]
  priorities: readonly Priority[]
  types: readonly TaskType[]
  projects: readonly string[]
  dateFrom: string | null
  dateTo: string | null
}

export const EMPTY_FILTER: TaskFilter = {
  text: '',
  statuses: [],
  priorities: [],
  types: [],
  projects: [],
  dateFrom: null,
  dateTo: null,
}

export function isFilterActive(filter: TaskFilter): boolean {
  return (
    filter.text.trim() !== '' ||
    filter.statuses.length > 0 ||
    filter.priorities.length > 0 ||
    filter.types.length > 0 ||
    filter.projects.length > 0 ||
    filter.dateFrom !== null
  )
}

export function toggleValue<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}

function inRange(due: string | null, from: string | null, to: string | null): boolean {
  if (from === null) {
    return true
  }
  return due !== null && due >= from && due <= (to ?? from)
}

function allows<T>(values: readonly T[], value: T): boolean {
  return values.length === 0 || values.includes(value)
}

export function taskMatcher(filter: TaskFilter): (task: Task) => boolean {
  const needle = normalizeSearch(filter.text.trim())
  const keyHex = parseKeyQuery(filter.text)
  return (task) =>
    allows(filter.statuses, statusFacet(task)) &&
    allows(filter.priorities, task.priority) &&
    allows(filter.types, task.type) &&
    allows(filter.projects, task.projectId ?? NO_PROJECT) &&
    inRange(task.dueDate, filter.dateFrom, filter.dateTo) &&
    (needle === '' || matchesSearch(task, needle, keyHex))
}

export interface FilterVisibility {
  status: boolean
  priority: boolean
  type: boolean
  project: boolean
  date: boolean
}

export function visibleFilter(filter: TaskFilter, visible: FilterVisibility): TaskFilter {
  return {
    text: filter.text,
    statuses: visible.status ? filter.statuses : [],
    priorities: visible.priority ? filter.priorities : [],
    types: visible.type ? filter.types : [],
    projects: visible.project ? filter.projects : [],
    dateFrom: visible.date ? filter.dateFrom : null,
    dateTo: visible.date ? filter.dateTo : null,
  }
}
