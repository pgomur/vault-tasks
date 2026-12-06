import { useVirtualizer } from '@tanstack/react-virtual'
import { type ReactElement, useCallback, useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'
import { useRowOptions } from './use-row-options'
import { VirtualRows } from './virtual-rows'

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
  const options = useRowOptions(items, estimateSize)
  const virtualizer = useVirtualizer({ ...options, getScrollElement, overscan: 6 })
  const total = virtualizer.getTotalSize()
  const style = useMemo(() => ({ height: total }), [total])
  return (
    <div ref={scrollRef} className={cn('overflow-y-auto overscroll-contain', className)}>
      <ul className="relative" style={style}>
        <VirtualRows source={virtualizer} items={items} margin={0} renderItem={renderItem} />
      </ul>
    </div>
  )
}
