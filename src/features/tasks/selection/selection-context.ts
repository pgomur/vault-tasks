import { createContext, useContext } from 'react'
import { noop } from '@/lib/noop'

export interface Selection {
  enabled: boolean
  mode: boolean
  selected: ReadonlySet<string>
  setMode: (on: boolean) => void
  toggle: (id: string, range: boolean) => void
  setMany: (ids: readonly string[], on: boolean) => void
  clear: () => void
}

const NOTHING: ReadonlySet<string> = new Set()

const DISABLED_SELECTION: Selection = {
  enabled: false,
  mode: false,
  selected: NOTHING,
  setMode: noop,
  toggle: noop,
  setMany: noop,
  clear: noop,
}

export const SelectionContext = createContext<Selection>(DISABLED_SELECTION)

export function useSelection(): Selection {
  return useContext(SelectionContext)
}
