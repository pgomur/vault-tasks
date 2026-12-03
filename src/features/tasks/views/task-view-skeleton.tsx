import type { ReactElement } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

const ROWS = ['a', 'b', 'c', 'd', 'e'] as const

export function TaskViewSkeleton(): ReactElement {
  return (
    <div aria-hidden="true" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-2 pb-32 lg:px-10 lg:py-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="h-11 w-full" />
      <div className="flex flex-col gap-3">
        {ROWS.map((row) => (
          <Skeleton key={row} className="h-9 w-full" />
        ))}
      </div>
    </div>
  )
}
