import type { ReactElement } from 'react'
import type { TaskType } from '@/db/types'
import { cn } from '@/lib/utils'
import { useMessages } from '@/i18n/locale'

const TYPE_CLASS: Record<TaskType, string> = {
  task: 'text-type-task',
  bug: 'text-type-bug',
  improvement: 'text-type-improvement',
}

function Glyph({ type }: { type: TaskType }): ReactElement {
  if (type === 'bug') {
    return <circle cx="12" cy="12" r="3.5" fill="currentColor" />
  }
  if (type === 'improvement') {
    return <path d="M12 16.5v-9M8 11l4-4 4 4" />
  }
  return <path d="M8 12.5l3 3 5-6" />
}

export function TypeIcon({ type, className }: { type: TaskType; className?: string }): ReactElement {
  const label = useMessages().types[type]
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={label}
      className={cn('size-3.5 shrink-0', TYPE_CLASS[type], className)}
    >
      <title>{label}</title>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <Glyph type={type} />
    </svg>
  )
}
