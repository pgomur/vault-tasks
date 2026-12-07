import { type ReactElement, useCallback } from 'react'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { TaskDetail } from './task-detail'

interface DetailDrawerProps {
  task: Task
  projects: Project[]
  onClose: () => void
  onOpenTask: (id: string) => void
}

export function DetailDrawer({ task, projects, onClose, onOpenTask }: DetailDrawerProps): ReactElement {
  const m = useMessages()
  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        onClose()
      }
    },
    [onClose],
  )
  return (
    <Drawer open onOpenChange={onOpenChange}>
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle className="sr-only">{m.detail.region}</DrawerTitle>
        <div className="overflow-y-auto px-5 pt-4 pb-8">
          <TaskDetail task={task} projects={projects} variant="sheet" onClose={onClose} onOpenTask={onOpenTask} />
        </div>
      </DrawerContent>
    </Drawer>
  )
}
