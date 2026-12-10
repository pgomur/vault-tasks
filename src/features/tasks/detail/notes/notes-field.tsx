import { lazy, type ReactElement, Suspense, useCallback, useMemo } from 'react'
import { Label } from '@/components/ui/label'
import { updateTask } from '@/db/tasks'
import type { Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

const LazyNotesEditor = lazy(async () => ({ default: (await import('./notes-editor')).NotesEditor }))

export function NotesField({ task, tall = false }: { task: Task; tall?: boolean }): ReactElement {
  const m = useMessages()
  const labelId = `notes-${task.id}`
  const save = useCallback(
    (notes: string) => {
      if (notes !== task.notes) {
        void updateTask(task.id, { notes })
      }
    },
    [task.id, task.notes],
  )
  const fallback = useMemo(
    () => (
      <div className={cn('min-h-16 rounded-md border px-3 py-2 text-sm whitespace-pre-wrap', tall && 'min-h-72')}>
        {task.notes}
      </div>
    ),
    [task.notes, tall],
  )
  return (
    <div className="flex flex-col gap-1.5">
      <Label id={labelId} className="text-muted-foreground text-xs">
        {m.detail.notes}
      </Label>
      <Suspense fallback={fallback}>
        <LazyNotesEditor
          notes={task.notes}
          editable={task.trashedAt === null}
          tall={tall}
          labelId={labelId}
          placeholder={m.detail.notesPlaceholder}
          onSave={save}
        />
      </Suspense>
    </div>
  )
}
