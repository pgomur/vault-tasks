import type { CardVariant } from './calendar-card'

export const CARD_WIDTH = 224
export const MORE_WIDTH = 88
export const CARD_GAP = 6
export const COMPACT_LIMIT = 3

export function rowCapacity(width: number, count: number): number {
  if (width <= 0) {
    return Math.min(count, COMPACT_LIMIT)
  }
  if (count * CARD_WIDTH + Math.max(0, count - 1) * CARD_GAP <= width) {
    return count
  }
  return Math.max(1, Math.floor((width - MORE_WIDTH) / (CARD_WIDTH + CARD_GAP)))
}

export function compactCapacity(count: number): number {
  return count > COMPACT_LIMIT ? COMPACT_LIMIT - 1 : count
}

export const ROW_CARD_HEIGHT = 82
export const TIGHT_CARD_HEIGHT = 54

export function rowVariant(height: number): CardVariant {
  if (height <= 0 || height >= ROW_CARD_HEIGHT) {
    return 'row'
  }
  return height >= TIGHT_CARD_HEIGHT ? 'tight' : 'line'
}
