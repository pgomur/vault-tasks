import type { Task } from '@/db/types'

export interface TaskAggregates {
  byTag: Map<string, number>
}

export interface TagCount {
  tag: string
  count: number
}

export interface SidebarCounts {
  tags: TagCount[]
}

export function emptyAggregates(): TaskAggregates {
  return { byTag: new Map() }
}

function bump(map: Map<string, number>, key: string, delta: number): void {
  const next = (map.get(key) ?? 0) + delta
  if (next === 0) {
    map.delete(key)
  } else {
    map.set(key, next)
  }
}

export function contribute(aggregates: TaskAggregates, task: Task, sign: 1 | -1): void {
  if (task.deleted !== undefined) {
    return
  }
  if (task.status === 'done' || task.trashedAt !== null) {
    return
  }
  for (const tag of task.tags) {
    bump(aggregates.byTag, tag, sign)
  }
}

export function cloneAggregates(aggregates: TaskAggregates): TaskAggregates {
  return { byTag: new Map(aggregates.byTag) }
}

export function sidebarCounts(aggregates: TaskAggregates): SidebarCounts {
  const tags = [...aggregates.byTag]
    .map(([tag, count]) => ({ tag, count }))
    .toSorted((a, b) => (a.tag < b.tag ? -1 : Number(a.tag > b.tag)))
  return { tags }
}
