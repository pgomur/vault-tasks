import type { Project, Task } from '@/db/types'
import { firstIndex } from '@/features/tasks/store/task-index'
import { localDayRange, toISODate } from '@/lib/dates'

export const MAX_ROWS = 6
export const NO_PROJECT_ID = 'none'

export interface DayActivity {
  date: string
  day: string
  count: number
}

export interface ProjectLoad {
  id: string
  name: string
  color: string | null
  count: number
}

function countBetween(done: readonly Task[], start: number, end: number): number {
  const from = firstIndex(done, (task) => (task.completedAt ?? 0) < end)
  const to = firstIndex(done, (task) => (task.completedAt ?? 0) < start)
  return to - from
}

function shiftDays(iso: string, offset: number): string {
  const date = new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) + offset)
  return toISODate(date)
}

export function completionsByDay(done: readonly Task[], today: string, days: number): DayActivity[] {
  const result: DayActivity[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = shiftDays(today, -offset)
    const [start, end] = localDayRange(date)
    result.push({ date, day: String(Number(date.slice(8, 10))), count: countBetween(done, start, end) })
  }
  return result
}

interface ProjectChartOptions {
  noProject: string
  projectIds: readonly string[]
  limit: number
}

export function projectLoads(
  byProject: ReadonlyMap<string, number>,
  pending: number,
  projects: readonly Project[],
  noProject: string,
): ProjectLoad[] {
  const loads: ProjectLoad[] = []
  let assigned = 0
  for (const project of projects) {
    const count = byProject.get(project.id) ?? 0
    assigned += count
    if (project.archivedAt === null) {
      loads.push({ id: project.id, name: project.name, color: project.color, count })
    }
  }
  loads.push({ id: NO_PROJECT_ID, name: noProject, color: null, count: pending - assigned })
  return loads
}

function byLoad(a: ProjectLoad, b: ProjectLoad): number {
  return b.count - a.count || a.name.localeCompare(b.name)
}

export function pendingByProject(
  byProject: ReadonlyMap<string, number>,
  pending: number,
  projects: readonly Project[],
  options: ProjectChartOptions,
): ProjectLoad[] {
  const busy = projectLoads(byProject, pending, projects, options.noProject)
    .filter((load) => load.count > 0)
    .toSorted(byLoad)
  const size = Math.min(options.limit, MAX_ROWS)
  const pinned = busy.filter((load) => options.projectIds.includes(load.id)).slice(0, size)
  const rest = busy.filter((load) => !pinned.includes(load)).slice(0, size - pinned.length)
  return [...pinned, ...rest].toSorted(byLoad)
}
