import { useVirtualizer } from '@tanstack/react-virtual'
import { type ReactElement, useCallback, useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'
import { VirtualRow } from './virtual-row'

interface VirtualScrollListProps<T extends { id: string }> {
  items: readonly T[]
  estimateSize: number
  renderItem: (item: T) => ReactElement
  className?: string
}

export function VirtualScrollList<T extends { id: string }>({
  items,
  estimateSize,
  renderItem,
  className,
}: VirtualScrollListProps<T>): ReactElement {
  const scrollRef = useRef<HTMLDivElement>(null)
  const getScrollElement = useCallback(() => scrollRef.current, [])
  const estimate = useCallback(() => estimateSize, [estimateSize])
  const getItemKey = useCallback((index: number) => items[index]?.id ?? index, [items])
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement,
    estimateSize: estimate,
    overscan: 6,
    getItemKey,
  })
  const total = virtualizer.getTotalSize()
  const style = useMemo(() => ({ height: total }), [total])
  return (
    <div ref={scrollRef} className={cn('overflow-y-auto overscroll-contain', className)}>
      <ul className="relative" style={style}>
        {virtualizer.getVirtualItems().map((row) => {
          const item = items[row.index]
          return item === undefined ? null : (
            <VirtualRow key={row.key} index={row.index} offset={row.start} measure={virtualizer.measureElement}>
              {renderItem(item)}
            </VirtualRow>
          )
        })}
      </ul>
    </div>
  )
}
