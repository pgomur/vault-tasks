import { type ReactElement, Suspense, useCallback } from 'react'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer'
import type { Project, Task } from '@/db/types'
import { useIsDesktop } from '@/hooks/use-media-query'
import { useMessages } from '@/i18n/locale'
import { LazyTaskDetail } from '@/features/tasks/lazy-dialogs'

interface TaskDetailHostProps {
  task: Task | undefined
  projects: Project[]
  onClose: () => void
  onOpenTask: (id: string) => void
}

export function TaskDetailHost({ task, projects, onClose, onOpenTask }: TaskDetailHostProps): ReactElement | null {
  const m = useMessages()
  const isDesktop = useIsDesktop()
  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onClose()
      }
    },
    [onClose],
  )
  if (task === undefined) {
    return null
  }
  if (isDesktop) {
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
  return (
    <Drawer open onOpenChange={onOpenChange}>
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle className="sr-only">{m.detail.region}</DrawerTitle>
        <div className="overflow-y-auto px-5 pt-4 pb-8">
          <Suspense fallback={null}>
            <LazyTaskDetail task={task} projects={projects} variant="sheet" onClose={onClose} onOpenTask={onOpenTask} />
          </Suspense>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
