import { type ReactElement, useCallback } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { PRIORITY_OPTIONS, parsePriority, priorityLabel } from '@/features/tasks/shared/priority'

export function PriorityField({ task }: { task: Task }): ReactElement {
  const m = useMessages()
  const onValueChange = useCallback(
    (value: string) => {
      const priority = parsePriority(value)
      if (priority !== null) {
        void updateTask(task.id, { priority })
      }
    },
    [task.id],
  )
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={String(task.priority)}
      onValueChange={onValueChange}
      aria-label={m.detail.priority}
      className="w-full lg:w-auto"
    >
      {PRIORITY_OPTIONS.map((priority) => (
        <ToggleGroupItem key={priority} value={String(priority)} className="h-11 flex-1 text-xs lg:h-8 lg:min-w-10">
          {priorityLabel(priority, m.priority.none, m.priority)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
