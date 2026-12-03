import { useMemo } from 'react'
import type { Project } from '@/db/types'
import { type SidebarCounts, emptyAggregates, sidebarCounts } from '@/features/tasks/store/task-aggregates'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useProjects } from '@/features/tasks/store/use-data'
import { todayISO } from '@/lib/dates'

const NO_PROJECTS: Project[] = []
const EMPTY = emptyAggregates()

export interface SidebarData {
  projects: Project[]
  counts: SidebarCounts
}

export function useSidebarData(): SidebarData {
  const aggregates = useTaskSnapshot()?.aggregates ?? EMPTY
  const projects = useProjects() ?? NO_PROJECTS
  const today = todayISO()
  return useMemo(() => ({ projects, counts: sidebarCounts(aggregates, today) }), [aggregates, projects, today])
}
