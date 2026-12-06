import type { VirtualItem } from '@tanstack/react-virtual'
import type { ReactElement } from 'react'
import { VirtualRow } from './virtual-row'

interface RowSource {
  getVirtualItems: () => VirtualItem[]
  measureElement: (element: Element | null) => void
}

interface VirtualRowsProps<T extends { id: string }> {
  source: RowSource
  items: readonly T[]
  margin: number
  renderItem: (item: T) => ReactElement
}

export function VirtualRows<T extends { id: string }>({
  source,
  items,
  margin,
  renderItem,
}: VirtualRowsProps<T>): ReactElement[] {
  return source.getVirtualItems().flatMap((row) => {
    const item = items[row.index]
    return item === undefined
      ? []
      : [
          <VirtualRow key={row.key} index={row.index} offset={row.start - margin} measure={source.measureElement}>
            {renderItem(item)}
          </VirtualRow>,
        ]
  })
}
