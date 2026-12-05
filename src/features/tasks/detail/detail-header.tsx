import { X } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import type { Task } from '@/db/types'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'
import { CopyTaskLinkButton, OpenTaskPageButton } from '@/features/tasks/page/task-link-buttons'
import { useMessages } from '@/i18n/locale'

interface DetailHeaderProps {
  task: Task
  variant: 'panel' | 'sheet'
  onClose: () => void
}

export function DetailHeader({ task, variant, onClose }: DetailHeaderProps): ReactElement {
  const m = useMessages()
  return (
    <div className="flex items-center justify-between gap-2">
      <TaskKeyLabel task={task} className="text-[13px] font-medium" />
      <div className="flex items-center">
        <CopyTaskLinkButton id={task.id} />
        <OpenTaskPageButton id={task.id} />
        {variant === 'panel' ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={m.detail.close}
            className="text-muted-foreground"
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  )
}
