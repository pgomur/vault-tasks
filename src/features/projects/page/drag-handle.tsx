import { GripVertical } from 'lucide-react'
import type { DragEvent, ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'

interface DragHandleProps {
  name: string
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void
}

export function DragHandle({ name, onDragStart }: DragHandleProps): ReactElement {
  const m = useMessages()
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      aria-label={m.projects.dragHandle(name)}
      className="text-muted-foreground hover:text-foreground hidden cursor-grab rounded p-0.5 active:cursor-grabbing lg:block"
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  )
}
