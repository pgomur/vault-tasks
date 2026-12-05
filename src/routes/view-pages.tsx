import { type ReactElement, useMemo } from 'react'
import { useHomeSettings } from '@/features/tasks/home/home-settings-store'
import { TaskPage } from '@/features/tasks/page/task-page'
import { TaskViewPage } from '@/features/tasks/views/task-view-page'
import type { View } from '@/features/tasks/views/views'

const UPCOMING_VIEW: View = { kind: 'upcoming' }
const ALL_VIEW: View = { kind: 'all' }
const COMPLETED_VIEW: View = { kind: 'completed' }

export function HomePage(): ReactElement {
  const { sections } = useHomeSettings()
  const view = useMemo<View>(() => ({ kind: 'home', sections }), [sections])
  return <TaskViewPage view={view} />
}

export function UpcomingPage(): ReactElement {
  return <TaskViewPage view={UPCOMING_VIEW} />
}

export function AllPage(): ReactElement {
  return <TaskViewPage view={ALL_VIEW} />
}

export function CompletedPage(): ReactElement {
  return <TaskViewPage view={COMPLETED_VIEW} />
}

function readString(source: unknown, key: string): string {
  if (typeof source !== 'object' || source === null || !(key in source)) {
    return ''
  }
  const value: unknown = Reflect.get(source, key)
  return typeof value === 'string' ? value : ''
}

export function ProjectPage({ params }: { params: unknown }): ReactElement {
  const projectId = readString(params, 'projectId')
  const view = useMemo<View>(() => ({ kind: 'project', projectId }), [projectId])
  return <TaskViewPage view={view} />
}

export function TagPage({ params }: { params: unknown }): ReactElement {
  const tag = readString(params, 'tag')
  const view = useMemo<View>(() => ({ kind: 'tag', tag }), [tag])
  return <TaskViewPage view={view} />
}

export function SearchPage({ search }: { search: unknown }): ReactElement {
  const query = readString(search, 'q')
  const view = useMemo<View>(() => ({ kind: 'search', query }), [query])
  return <TaskViewPage view={view} />
}

export function TaskRoutePage({ params }: { params: unknown }): ReactElement {
  return <TaskPage taskKey={readString(params, 'key')} />
}
