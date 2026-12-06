import type { ReactElement } from 'react'
import type { TaskType } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

const TYPE_CLASS: Record<TaskType, string> = {
  task: 'text-type-task',
  bug: 'text-type-bug',
  improvement: 'text-type-improvement',
}

interface TypeIconProps {
  type: TaskType
  className?: string
  decorative?: boolean
}

function Glyph({ type }: { type: TaskType }): ReactElement {
  if (type === 'bug') {
    return <circle cx="8" cy="8" r="2.75" className="fill-background stroke-none" />
  }
  if (type === 'improvement') {
    return <path d="M8 11.75V4.5M4.75 7.5 8 4.25l3.25 3.25" />
  }
  return <path d="M4.5 8.25 6.9 10.6 11.5 5.5" />
}

export function TypeIcon({ type, className, decorative = false }: TypeIconProps): ReactElement {
  const label = useMessages().types[type]
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label}
      className={cn('stroke-background size-4 shrink-0', TYPE_CLASS[type], className)}
    >
      {decorative ? null : <title>{label}</title>}
      <rect width="16" height="16" rx="3.5" fill="currentColor" stroke="none" />
      <Glyph type={type} />
    </svg>
  )
}
