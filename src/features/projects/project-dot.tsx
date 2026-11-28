import { type ReactElement, useMemo } from 'react'
import { cn } from '@/lib/utils'

export function ProjectDot({ color, className }: { color: string; className?: string }): ReactElement {
  const style = useMemo(() => ({ backgroundColor: color }), [color])
  return <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', className)} style={style} />
}
