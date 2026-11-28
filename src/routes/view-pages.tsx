import { type ReactElement, useMemo } from 'react'
import { TaskViewPage } from '@/features/tasks/task-view-page'
import type { View } from '@/features/tasks/views'

const TODAY_VIEW: View = { kind: 'today' }
const UPCOMING_VIEW: View = { kind: 'upcoming' }
const ALL_VIEW: View = { kind: 'all' }
const COMPLETED_VIEW: View = { kind: 'completed' }

export function TodayPage(): ReactElement | null {
  return <TaskViewPage view={TODAY_VIEW} />
}

export function UpcomingPage(): ReactElement | null {
  return <TaskViewPage view={UPCOMING_VIEW} />
}

export function AllPage(): ReactElement | null {
  return <TaskViewPage view={ALL_VIEW} />
}

export function CompletedPage(): ReactElement | null {
  return <TaskViewPage view={COMPLETED_VIEW} />
}

function readString(source: unknown, key: string): string {
  if (typeof source !== 'object' || source === null || !(key in source)) {
    return ''
  }
  const value: unknown = Reflect.get(source, key)
  return typeof value === 'string' ? value : ''
}

export function ProjectPage({ params }: { params: unknown }): ReactElement | null {
  const projectId = readString(params, 'projectId')
  const view = useMemo<View>(() => ({ kind: 'project', projectId }), [projectId])
  return <TaskViewPage view={view} />
}

export function TagPage({ params }: { params: unknown }): ReactElement | null {
  const tag = readString(params, 'tag')
  const view = useMemo<View>(() => ({ kind: 'tag', tag }), [tag])
  return <TaskViewPage view={view} />
}

export function SearchPage({ search }: { search: unknown }): ReactElement | null {
  const query = readString(search, 'q')
  const view = useMemo<View>(() => ({ kind: 'search', query }), [query])
  return <TaskViewPage view={view} />
}
