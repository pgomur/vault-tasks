import { useCallback } from 'react'

interface RowOptions {
  count: number
  estimateSize: () => number
  getItemKey: (index: number) => string | number
}

export function useRowOptions(items: ReadonlyArray<{ id: string }>, estimateSize: number): RowOptions {
  const estimate = useCallback(() => estimateSize, [estimateSize])
  const getItemKey = useCallback((index: number) => items[index]?.id ?? index, [items])
  return { count: items.length, estimateSize: estimate, getItemKey }
}
