import { useVirtualizer } from '@tanstack/react-virtual'
import { type ReactElement, useCallback, useMemo, useRef } from 'react'
import { useContainerScrollMargin } from '@/hooks/use-container-scroll-margin'
import { cn } from '@/lib/utils'
import { VirtualRow } from './virtual-row'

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
  const estimate = useCallback(() => estimateSize, [estimateSize])
  const getItemKey = useCallback((index: number) => items[index]?.id ?? index, [items])
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement,
    estimateSize: estimate,
    overscan: 10,
    scrollMargin: margin,
    getItemKey,
  })
  const total = virtualizer.getTotalSize()
  const style = useMemo(() => ({ height: total }), [total])
  return (
    <ul ref={listRef} className={cn('relative', className)} style={style}>
      {virtualizer.getVirtualItems().map((row) => {
        const item = items[row.index]
        return item === undefined ? null : (
          <VirtualRow key={row.key} index={row.index} offset={row.start - margin} measure={virtualizer.measureElement}>
            {renderItem(item)}
          </VirtualRow>
        )
      })}
    </ul>
  )
}
