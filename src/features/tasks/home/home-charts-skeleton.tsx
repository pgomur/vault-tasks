import type { ReactElement } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function HomeChartsSkeleton({ count }: { count: number }): ReactElement {
  return (
    <div aria-hidden="true" className={cn('order-last grid gap-4 lg:order-none', count > 1 && 'lg:grid-cols-2')}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-[284px] rounded-xl" />
      ))}
    </div>
  )
}
