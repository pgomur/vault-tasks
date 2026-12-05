import type { ReactElement } from 'react'
import { cn } from '@/lib/utils'

const SHOW_FROM = 0.8

export function LengthCounter({
  length,
  max,
  className,
}: {
  length: number
  max: number
  className?: string
}): ReactElement | null {
  if (length < max * SHOW_FROM) {
    return null
  }
  return (
    <span
      aria-live="polite"
      className={cn(
        'text-muted-foreground text-xs tabular-nums',
        length >= max && 'text-warning font-medium',
        className,
      )}
    >
      {length}/{max}
    </span>
  )
}
