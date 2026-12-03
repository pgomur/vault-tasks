import { X } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { TaskKeyLabel } from '@/features/tasks/keys/task-key-label'

interface DetailHeaderProps {
  task: Task
  variant: 'panel' | 'sheet'
  onClose: () => void
}

export function DetailHeader({ task, variant, onClose }: DetailHeaderProps): ReactElement {
  const m = useMessages()
  if (variant === 'sheet') {
    return <TaskKeyLabel task={task} className="text-[13px] font-medium" />
  }
  return (
    <div className="flex items-center justify-between">
      <TaskKeyLabel task={task} className="text-[13px] font-medium" />
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        aria-label={m.detail.close}
        className="text-muted-foreground"
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  )
}
