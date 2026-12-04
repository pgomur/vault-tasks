import { type ReactElement, type ReactNode, useState } from 'react'
import { useIsDesktop } from '@/hooks/use-media-query'
import { cn } from '@/lib/utils'
import { ScrollContainerContext } from './scroll-container-context'

export function DesktopScrollArea({ className, children }: { className?: string; children: ReactNode }): ReactElement {
  const isDesktop = useIsDesktop()
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  return (
    <div ref={setElement} className={cn('lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain', className)}>
      <ScrollContainerContext value={isDesktop ? element : null}>{children}</ScrollContainerContext>
    </div>
  )
}
