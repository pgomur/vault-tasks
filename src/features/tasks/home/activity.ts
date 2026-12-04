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

export function pendingByProject(
  byProject: ReadonlyMap<string, number>,
  pending: number,
  projects: readonly Project[],
  options: ProjectChartOptions,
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
  loads.push({ id: NO_PROJECT_ID, name: options.noProject, color: null, count: pending - assigned })
  const chosen = options.projectIds
  const rows =
    chosen.length === 0 ? loads.filter((load) => load.count > 0) : loads.filter((load) => chosen.includes(load.id))
  rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  return rows.slice(0, Math.min(options.limit, MAX_ROWS))
}
