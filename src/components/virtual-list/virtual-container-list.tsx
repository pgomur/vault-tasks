import { useVirtualizer } from '@tanstack/react-virtual'
import { type ReactElement, useCallback, useMemo, useRef } from 'react'
import { useContainerScrollMargin } from '@/hooks/use-container-scroll-margin'
import { cn } from '@/lib/utils'
import { useRowOptions } from './use-row-options'
import { VirtualRows } from './virtual-rows'

interface VirtualContainerListProps<T extends { id: string }> {
  items: readonly T[]
  estimateSize: number
  renderItem: (item: T) => ReactElement
  scrollElement: HTMLElement
  className?: string
}

export function VirtualContainerList<T extends { id: string }>({
  items,
  estimateSize,
  renderItem,
  scrollElement,
  className,
}: VirtualContainerListProps<T>): ReactElement {
  const listRef = useRef<HTMLUListElement>(null)
  const margin = useContainerScrollMargin(listRef, scrollElement)
  const getScrollElement = useCallback(() => scrollElement, [scrollElement])
  const options = useRowOptions(items, estimateSize)
  const virtualizer = useVirtualizer({ ...options, getScrollElement, overscan: 10, scrollMargin: margin })
  const total = virtualizer.getTotalSize()
  const style = useMemo(() => ({ height: total }), [total])
  return (
    <ul ref={listRef} className={cn('relative', className)} style={style}>
      <VirtualRows source={virtualizer} items={items} margin={margin} renderItem={renderItem} />
    </ul>
  )
}
