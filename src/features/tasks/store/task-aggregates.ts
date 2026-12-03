import type { Task } from '@/db/types'

export interface TaskAggregates {
  pendingByDue: Map<string, number>
  byProject: Map<string, number>
  byTag: Map<string, number>
  pending: number
  alive: number
}

export interface TagCount {
  tag: string
  count: number
}

export interface SidebarCounts {
  today: number
  upcoming: number
  all: number
  byProject: ReadonlyMap<string, number>
  tags: TagCount[]
  alive: number
}

export function emptyAggregates(): TaskAggregates {
  return { pendingByDue: new Map(), byProject: new Map(), byTag: new Map(), pending: 0, alive: 0 }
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
  aggregates.alive += sign
  if (task.status === 'done') {
    return
  }
  aggregates.pending += sign
  if (task.dueDate !== null) {
    bump(aggregates.pendingByDue, task.dueDate, sign)
  }
  if (task.projectId !== null) {
    bump(aggregates.byProject, task.projectId, sign)
  }
  for (const tag of task.tags) {
    bump(aggregates.byTag, tag, sign)
  }
}

export function cloneAggregates(aggregates: TaskAggregates): TaskAggregates {
  return {
    pendingByDue: new Map(aggregates.pendingByDue),
    byProject: new Map(aggregates.byProject),
    byTag: new Map(aggregates.byTag),
    pending: aggregates.pending,
    alive: aggregates.alive,
  }
}

export function sidebarCounts(aggregates: TaskAggregates, today: string): SidebarCounts {
  let dueNow = 0
  let upcoming = 0
  for (const [due, count] of aggregates.pendingByDue) {
    if (due <= today) {
      dueNow += count
    } else {
      upcoming += count
    }
  }
  const tags = [...aggregates.byTag]
    .map(([tag, count]) => ({ tag, count }))
    .toSorted((a, b) => (a.tag < b.tag ? -1 : Number(a.tag > b.tag)))
  return {
    today: dueNow,
    upcoming,
    all: aggregates.pending,
    byProject: aggregates.byProject,
    tags,
    alive: aggregates.alive,
  }
}
