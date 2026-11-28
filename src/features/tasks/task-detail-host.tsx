import { type ReactElement, useCallback } from 'react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import type { Project, Task } from '@/db/types'
import { useIsDesktop } from '@/hooks/use-media-query'
import { useMessages } from '@/i18n/locale'
import { TaskDetail } from './task-detail'

interface TaskDetailHostProps {
  task: Task | undefined
  projects: Project[]
  onClose: () => void
}

export function TaskDetailHost({ task, projects, onClose }: TaskDetailHostProps): ReactElement | null {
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
        <TaskDetail task={task} projects={projects} variant="panel" onClose={onClose} />
      </aside>
    )
  }
  return (
    <Sheet open onOpenChange={onOpenChange}>
      <SheetContent side="bottom" aria-describedby={undefined} className="gap-4 px-5 pt-2 pb-8">
        <span aria-hidden="true" className="bg-check mx-auto h-[5px] w-9 rounded-full" />
        <SheetTitle className="sr-only">{m.detail.region}</SheetTitle>
        <TaskDetail task={task} projects={projects} variant="sheet" onClose={onClose} />
      </SheetContent>
    </Sheet>
  )
}
