import { type RefObject, useEffect, useState } from 'react'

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
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const element = grid.current
    const observer = new ResizeObserver((entries) => {
      setHeight(entries[0]?.contentRect.height ?? 0)
    })
    if (element !== null) {
      observer.observe(element)
    }
    return () => {
      observer.disconnect()
    }
  }, [grid])
  return rowLimit(height, rows)
}
