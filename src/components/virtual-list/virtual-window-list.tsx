import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { type ReactElement, useMemo, useRef } from 'react'
import { useScrollMargin } from '@/hooks/use-scroll-margin'
import { cn } from '@/lib/utils'
import { useRowOptions } from './use-row-options'
import { VirtualRows } from './virtual-rows'

interface VirtualWindowListProps<T extends { id: string }> {
  items: readonly T[]
  estimateSize: number
  renderItem: (item: T) => ReactElement
  className?: string
}

export function VirtualWindowList<T extends { id: string }>({
  items,
  estimateSize,
  renderItem,
  className,
}: VirtualWindowListProps<T>): ReactElement {
  const listRef = useRef<HTMLUListElement>(null)
  const margin = useScrollMargin(listRef)
  const options = useRowOptions(items, estimateSize)
  const virtualizer = useWindowVirtualizer({ ...options, overscan: 10, scrollMargin: margin })
  const total = virtualizer.getTotalSize()
  const style = useMemo(() => ({ height: total }), [total])
  return (
    <ul ref={listRef} className={cn('relative', className)} style={style}>
      <VirtualRows source={virtualizer} items={items} margin={margin} renderItem={renderItem} />
    </ul>
  )
}
