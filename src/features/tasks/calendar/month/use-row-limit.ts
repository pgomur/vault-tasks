import type { RefObject } from 'react'
import { useElementSize } from '@/hooks/use-element-size'

const CELL_CHROME = 40
const SLOT_HEIGHT = 26
const FALLBACK_LIMIT = 3

export function rowLimit(height: number, rows: number): number {
  if (height <= 0 || rows <= 0) {
    return FALLBACK_LIMIT
  }
  return Math.max(1, Math.floor((height / rows - CELL_CHROME) / SLOT_HEIGHT))
}

export function useRowLimit(grid: RefObject<HTMLElement | null>, rows: number): number {
  return rowLimit(useElementSize(grid).height, rows)
}
