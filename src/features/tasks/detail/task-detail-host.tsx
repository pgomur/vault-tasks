import { type ReactElement, Suspense } from 'react'
import type { Project, Task } from '@/db/types'
import { useIsDesktop } from '@/hooks/use-media-query'
import { useMessages } from '@/i18n/locale'
import { LazyDetailDrawer, LazyTaskDetail } from '@/features/tasks/lazy-dialogs'

interface TaskDetailHostProps {
  task: Task | undefined
  projects: Project[]
  onClose: () => void
  onOpenTask: (id: string) => void
}

export function TaskDetailHost({ task, projects, onClose, onOpenTask }: TaskDetailHostProps): ReactElement | null {
  const m = useMessages()
  const isDesktop = useIsDesktop()
  if (task === undefined) {
    return null
  }
  if (!isDesktop) {
    return (
      <Suspense fallback={null}>
        <LazyDetailDrawer task={task} projects={projects} onClose={onClose} onOpenTask={onOpenTask} />
      </Suspense>
    )
  }
  return (
    <aside
      aria-label={m.detail.region}
      className="sticky top-0 h-svh w-[340px] shrink-0 overflow-y-auto border-l px-6 py-5"
    >
      <Suspense fallback={null}>
        <LazyTaskDetail task={task} projects={projects} variant="panel" onClose={onClose} onOpenTask={onOpenTask} />
      </Suspense>
    </aside>
  )
}
