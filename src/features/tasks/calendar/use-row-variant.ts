import type { RefObject } from 'react'
import { useIsDesktop } from '@/hooks/use-media-query'
import type { CardVariant } from './calendar-card'
import { rowVariant } from './row-capacity'
import { useElementSize } from './use-element-size'

export function useRowVariant(row: RefObject<HTMLElement | null>): CardVariant {
  const { height } = useElementSize(row)
  const desktop = useIsDesktop()
  return desktop ? rowVariant(height) : 'list'
}
